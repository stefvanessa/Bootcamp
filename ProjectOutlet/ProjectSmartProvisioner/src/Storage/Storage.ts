import { randomUUID, UUID } from "crypto";
import { cloneDeep } from "lodash";
import { StorageNotification } from "../Storage/StorageTypes";
import { IngredientName } from "../Ingredient/IngredientEnums";
import { IngredientConfig, StorageIngredient } from "../Ingredient/IngredientTypes";
import { StorageQuantityUpdateOperation, StorageType } from "../Storage/StorageEnums";
import { BATCH_THRESHOLD, NOTIFY_SHORTAGE_DELAY, REMOVE_INGREDIENT_DELAY, STORAGE_TYPE_CONFIG, URGENT_THRESHOLD } from "../config/storageConfig";
import { notificationQueue } from "../shared/intermediateObjects";
import { calculatePercentage, checkQuantityFields } from "../shared/helperFunctions";
import { ErrorMessages, StorageMessages } from "../config/messagesConfig";
import { logStorage } from "../shared/logger";

/**
* Represents a storage unit that holds a fixed set of ingredients of a specific type (e.g. MEAT, RAW, etc)
* Responsibilities:
* -  Tracks current, min and max quantity for each ingredient
* -  Detects shortages after every removal and pushes notifications to the global notification queue
* A shortage is triggered when an ingredient's quantity falls below the BATCH_THRESHOLD.
* If it also falls below URGENT_THRESHOLD, the notification is changed to urgent priority.
*/
export class Storage {

  /**
   * Represents a unique id for each storage.
   */
  public readonly id: UUID;

  /**
   * Represents the type of the storage.
   * (e.g. Raw Ingredient Storage, Meat Storage, etc)
   */
  public readonly storageType: StorageType;

  /**
   * Represents the ingredients found in the storage.
   *
   * key -> The ingredient's name
   * value -> The configuration of the ingredient (current quantity, maximum quantity and minimum quantity)
   */
  private storageIngredients: Map<IngredientName, IngredientConfig>;

  /**
   * Tracks the last notification sent per ingredient.
   * Used by evaluateShortage to avoid sending duplicate notifications.
   *
   * key -> ingredient name  
   * value -> the last notification sent for that ingredient
   */
  private notifiedIngredients: Map<IngredientName, StorageNotification>;

  constructor(storageType: StorageType) {
    this.id = randomUUID();
    this.storageType = storageType;
    this.storageIngredients = new Map(); //initially empty
    this.notifiedIngredients = new Map();
    if (this.validateStorageType()) this.setStorageIngredients();
    else throw new Error(ErrorMessages.storageNotFound);
  }

  /**
   * Returns a deep copy of the storage ingredients map.
   * @returns {ReadonlyMap<IngredientName, IngredientConfig>} A snapshot of all ingredients and their current quantity.
   */
  public getStorageIngredients(): ReadonlyMap<IngredientName, IngredientConfig> {
    return cloneDeep(this.storageIngredients);
  }

  /**
   * Increases the current quantity of the given ingredient.
   * @param ingredient The ingredient to restock
   * @param quantity The amount that will be added
   * @returns {number} The quantity that was added
   * @throws If ingredient update validation fails
   * @remarks Will be called by StorageHandler after a delivery is completed
   */
  public addIngredient(ingredient: IngredientName, quantity: number): number {
    if (!this.validateIngredientUpdate(ingredient, quantity, StorageQuantityUpdateOperation.ADD)) {
      throw new Error(ErrorMessages.ingredientUpdateFailed(ingredient));
    } else {
      const ingredientToBeModified: IngredientConfig | undefined = this.storageIngredients.get(ingredient);
      ingredientToBeModified!.currentQuantity += quantity;
      this.notifiedIngredients.delete(ingredient);
      logStorage(StorageMessages.addIngredient.success(ingredient, quantity, ingredientToBeModified!.currentQuantity, this.storageType));
      return quantity;
    }
  }

  /**
   * Decreases the quantity of the given ingredient.
   * @param ingredient The ingredient being consumed
   * @param quantity The amount that will be removed
   * @returns {Promise<number>} The quantity that was removed
   * @throws If ingredient update validation fails
   */
  public removeIngredient(ingredient: IngredientName, quantity: number): Promise<number> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!this.validateIngredientUpdate(ingredient, quantity, StorageQuantityUpdateOperation.REMOVE)) {
          reject(new Error(ErrorMessages.ingredientUpdateFailed(ingredient)));
        } else {
          const ingredientToBeModified: IngredientConfig | undefined = this.storageIngredients.get(ingredient);
          ingredientToBeModified!.currentQuantity -= quantity;
          this.detectShortages().then(() => {
            logStorage(StorageMessages.removeIngredient.success(ingredient, quantity, ingredientToBeModified!.currentQuantity, this.storageType));
            resolve(quantity);
          });
        }
      }, REMOVE_INGREDIENT_DELAY)
    })
  }

  /**
   * Scans every ingredient in the storage after a removal.
   * For each ingredient:
   * -  If the resulting quantity is still below BATCH_THRESHOLD, evaluates whether a new notification should be sent.
   * -  Clears the tracked notification for any ingredient that got back above BATCH_THRESHOLD.
   * @returns {Promise<number>} The amount of new detected shortages
   */
  private detectShortages(): Promise<number> {
    let shortagesDetectedCounter: number = 0;
    //TO UPDATE: PLAIN RETURNS
    return Array.from(this.storageIngredients.entries()).reduce((chain, [ingredient, ingredientProperties]) => {
      return chain.then(() => {
        const percentageLevel: number = this.computeIngredientQuantityPercentage({
          currentQuantity: ingredientProperties.currentQuantity,
          minStorageQuantity: ingredientProperties.minQuantity,
          maxStorageQuantity: ingredientProperties.maxQuantity,
        } as StorageNotification);
        if (percentageLevel >= BATCH_THRESHOLD) {
          return Promise.resolve();
        } else if (!this.notifiedIngredients.has(ingredient)) {
          return this.notifyShortage(ingredient).then(() => {
            shortagesDetectedCounter++;
          });
        } else if (this.evaluateShortage(ingredient, percentageLevel)) {
          return this.notifyShortage(ingredient).then(() => {
            shortagesDetectedCounter++;
          });
        } else {
          return Promise.resolve();
        }
      })
    }, Promise.resolve()).then(() => {
      return shortagesDetectedCounter;
    })
  }

  /**
   * Determines whether a new shortage notification should be sent for the given ingredient.
   * It prevents duplicate notifications by comparing the current shortage level with the level already notified.
   * A new notification will be sent only if the level changed (e.g. from BATCH to URGENT)
   * @param ingredient The ingredient being evaluated
   * @param percentage The ingredient's current quantity as percentage
   * @returns {boolean} True if the shortage level changed and a notification should be sent
   * @remarks Assumes notifiedIngredients already has an entry for this ingredient, as it is checked in detectShortages before this call.
   */
  private evaluateShortage(ingredient: IngredientName, percentage: number): boolean {
    const existingNotification: StorageNotification = this.notifiedIngredients.get(ingredient)!;
    const oldPercentage: number = this.computeIngredientQuantityPercentage(existingNotification);
    const wasUrgent: boolean = oldPercentage < URGENT_THRESHOLD;
    const isUrgent: boolean = percentage < URGENT_THRESHOLD;
    //Notify only if the urgency level changed (e.g. BATCH -> URGENT or vice versa)
    let needNotification: boolean;
    if (wasUrgent !== isUrgent) needNotification = true;
    else needNotification = false;
    return needNotification;
  }

  /**
   * Computes the percentage of an ingredient based on its current, min and max quantities.
   * @param notification The notification object that keeps the quantity bounds.
   * @returns {number} A value between 0 and 100, indicating how the ingredient's current quantity as a percentage
   */
  private computeIngredientQuantityPercentage(notification: StorageNotification): number {
    const { currentQuantity, minStorageQuantity, maxStorageQuantity } = notification;
    const percentage: number = calculatePercentage(currentQuantity, maxStorageQuantity, minStorageQuantity);
    return percentage;
  }

  /**
   * Creates a shortage notification for the given ingredient and pushes it to the global notification queue.
   * Additionally, it records the notification internally so evaluateShortage can avoid re-notifying it.
   * @param ingredient The ingredient for which the notification is sent
   * @returns {StorageNotification} The notification that was created and enqueued
   */
  private notifyShortage(ingredient: IngredientName): Promise<StorageNotification> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const newNotification: StorageNotification = this.createNotification(ingredient);
        notificationQueue.push(newNotification);
        this.notifiedIngredients.set(ingredient, newNotification);
        const percentage = calculatePercentage(newNotification.currentQuantity, newNotification.maxStorageQuantity, newNotification.minStorageQuantity);
        logStorage(StorageMessages.notifyShortage.notificationCreated(ingredient, newNotification.currentQuantity, newNotification.maxStorageQuantity, percentage));
        resolve(newNotification);
      }, NOTIFY_SHORTAGE_DELAY)
    })
  }

  /**
   * Helper function that validates the current storage's type before populating its storage ingredients map.
   * A storage type is valid if it is found in the StorageType enum.
   * @returns {boolean} True if the storage is valid, or false otherwise
   */
  private validateStorageType(): boolean {
    if (!Object.values(StorageType).includes(this.storageType)) {
      logStorage(StorageMessages.validateStorageType.notFound);
      return false;
    } else {
      return true;
    }
  }

  /**
   * Populates the storageIngredients map using the configuration defined in STORAGE_TYPE_CONFIG.
   * It is called once in the constructor and each ingredient gets validated before being inserted.
   * @returns {Map<IngredientName, IngredientConfig>} The fully populated ingredient map
   */
  private setStorageIngredients(): Map<IngredientName, IngredientConfig> {
    //Retrieves the configuration corresponding to the storage type that needs to be populated
    const correctStorage: StorageIngredient[] =
      STORAGE_TYPE_CONFIG[this.storageType];
    correctStorage.forEach((ingredient) => {
      //Check for minQuantity to be less than maxQuantity (and both to be non-negative numbers)
      if (!this.validateQuantities(ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)) {
        throw new Error(ErrorMessages.invalidMinMaxRelation);
      } else {
        this.storageIngredients.set(ingredient.name, {
          currentQuantity: ingredient.currentQuantity,
          maxQuantity: ingredient.maxQuantity,
          minQuantity: ingredient.minQuantity,
        });
      }
    });
    const populatedIngredients: Map<IngredientName, IngredientConfig> = this.storageIngredients;
    return populatedIngredients;
  }

  /**
   * Helper function that validates the minimum and maximum quantity of an ingredient before it is inserted
   * into the storage.
   * The quantity values are valid if:
   * -  They are both non-negative numbers
   * -  Min quantity is less than max quantity
   * @param minQuantity The lower bound from the ingredient configuration
   * @param maxQuantity The upper bound from the ingredient configuration
   * @returns {boolean} True if the values are valid, or false otherwise
   */
  private validateQuantities(minQuantity: number, maxQuantity: number, currentQuantity: number): boolean {
    let isValid = checkQuantityFields(minQuantity, maxQuantity, currentQuantity);
    return isValid;
  }

  /**
   * Helper function that validates a quantity update (add or remove) before it is applied.
   * Prevents the storage from entering an unaccepted amount by checking if the quantity would go outside the bounds.
   * In order for the update to be valid:
   * -  The ingredient must exist in this storage
   * -  The quantity must be non-negative
   * -  For ADD: currentQuantity + quantity must not exceed maxQuantity
   * -  For REMOVE: currentQuantity - quantity must not go below minQuantity
   * @param ingredient The ingredient to be updated
   * @param quantity The amount to add or remove
   * @param operation Whether this is an ADD or REMOVE operation
   * @returns {boolean} True if the update is safe, or false otherwise
   */
  private validateIngredientUpdate(ingredient: IngredientName, quantity: number, operation: StorageQuantityUpdateOperation): boolean {
    if (!this.storageIngredients.has(ingredient)) {
      return false;
    } else if (quantity < 0) {
      return false;
    } else {
      const ingredientToBeModified: IngredientConfig | undefined =
        this.storageIngredients.get(ingredient);
      const currentQuantity: number = ingredientToBeModified!.currentQuantity;
      if (operation === StorageQuantityUpdateOperation.ADD) {
        const maxStorageQuantity: number = ingredientToBeModified!.maxQuantity;
        if (currentQuantity + quantity > maxStorageQuantity) {
          return false;
        } else {
          let isValid: boolean = true;
          return isValid;
        }
      } else {
        const minStorageQuantity: number = ingredientToBeModified!.minQuantity;
        if (currentQuantity - quantity < minStorageQuantity) {
          return false;
        } else {
          let isValid: boolean = true;
          return isValid;
        }
      }
    }
  }

  /**
   * Builds a storage notification from the current state of the given ingredient
   * @param ingredient The ingredient triggered the shortage
   * @returns {StorageNotification} A notification ready to be pushed in the order queue
   */
  private createNotification(ingredient: IngredientName): StorageNotification {
    const notificationIngredientProperties: IngredientConfig =
      this.storageIngredients.get(ingredient)!;
    const newNotification: StorageNotification = {
      id: randomUUID(),
      ingredient,
      currentQuantity: notificationIngredientProperties.currentQuantity,
      minStorageQuantity: notificationIngredientProperties.minQuantity,
      maxStorageQuantity: notificationIngredientProperties.maxQuantity,
    };
    return newNotification;
  }
}