import { randomUUID, UUID } from "crypto";
import { StorageHandlerState } from "./StorageHandlerEnums";
import { Storage } from "../Storage/Storage";
import { IngredientName } from "../Ingredient/IngredientEnums";
import { activeOrdersHandler, ordersFromProviders } from "../shared/intermediateObjects";
import { ProviderOrder } from "../Provider/ProviderTypes"
import { Order } from "../Order/OrderType";
import { OrderStatus } from "../Order/Enums/OrderStatusEnum";
import { ErrorMessages, StorageHandlerMessages } from "../config/messagesConfig";
import { logStorageHandler } from "../shared/logger";
import { REFILL_DELAY, WAIT_FOR_DELIVERY_INTERVAL } from "../config/storageConfig";

/**
* Receives ingredient deliveries from providers and adds them in the correct storage.
* Responsibilities:
* -  Validates incoming provider orders before processing
* -  Accumulates partial deliveries until the full required quantity is received
* -  Triggers a storage refill once an order is complete
*/
export class StorageHandler {

  /**Represents a unique id for the storage handler instance*/
  public readonly id: UUID;

  /** Represents the current state of the storage:
   * - IDLE - the storage handler is free to receive deliveries
   * - BUSY - the storage handler is currently in the process of refilling a storage
   */
  private currentState: StorageHandlerState;

  /** Represents the collection of storages which the storage handler is managing*/
  private storages: Storage[];

  /** Tracks incomplete orders and the quantity received so far
   *
   * key -> orderId  
   * value -> the currently accumulated quantity from all the deliveries  
   *
   * Once the accumulated quantity reaches the order's required quantity, the refill is triggered and
   * the entry is removed from the map
   */
  private incompleteOrders: Map<string, number>;

  constructor(storages: Storage[]) {
    this.id = randomUUID();
    this.currentState = StorageHandlerState.IDLE;
    this.storages = storages;
    this.incompleteOrders = new Map();
  }

  /**
   * Gets the state of the current storage instance instance.
   * @returns {StorageHandlerState} The current state of the storage handler
   */
  public getStorageHandlerState(): StorageHandlerState {
    return this.currentState;
  }

  /**
   * Entry point for incoming provider deliveries.
   * Gets the next delivery from the global ordersFromProviders queue, validates it and triggers the
   * processing of the order.
   * @returns {boolean} True if a delivery was successfully processed, or false otherwise
   */
  public receiveOrder(): Promise<boolean> {
    if (this.currentState === StorageHandlerState.BUSY) {
      logStorageHandler(StorageHandlerMessages.receiveOrder.busyStorageHandler);
      return Promise.resolve(false);
    } else {
      if (ordersFromProviders.length === 0) {
        logStorageHandler(StorageHandlerMessages.receiveOrder.noOrdersFromProviders);
        return Promise.resolve(false)
      }
      else {
        const providerOrder: ProviderOrder = ordersFromProviders.shift()!;
        if (!this.validateProviderOrder(providerOrder)) {
          return Promise.resolve(false);
        } else {
          this.currentState = StorageHandlerState.BUSY;
          return this.processOrder(providerOrder).then((done) => {
            if (done)
              return true;
            else return this.waitForNextDelivery(providerOrder.order.id)
          }).finally(() => {
            this.currentState = StorageHandlerState.IDLE
          })
        }
      }
    }
  }

  /**
   * Checks that an incoming provider delivery has a valid structure and its ID can be found in the activeOrdersHandler.
   * Called before any processing occurs. The delivery is skipped and logged if it is invalid.
   * @param providerOrder The delivery to validate
   * @returns {boolean} True if the delivery is safe to process, or false otherwise
   */
  private validateProviderOrder(providerOrder: ProviderOrder): boolean {
    const order: Order = providerOrder.order;
    const isValidStructure: boolean =
      typeof order.id === "string" &&
      typeof order.requiredQuantity === "number" &&
      order.requiredQuantity > 0 &&
      typeof providerOrder.sentQuantity === "number" &&
      providerOrder.sentQuantity >= 0;
    const isKnownOrder: boolean = activeOrdersHandler.has(order.id); //reject deliveries that were not created by the Dispatch
    const isValid: boolean = isValidStructure && isKnownOrder;
    if (!isValid) {
      logStorageHandler(StorageHandlerMessages.validateProviderOrder.invalid(order.id));
    } else {
      logStorageHandler(StorageHandlerMessages.validateProviderOrder.valid(order.id));
    }
    return isValid;
  }

  /**
   * Processes a validated provider delivery.
   * Accumulates the delivered quantity across partial deliveries.
   * If the provider flags this as the final delivery, the storage is refilled with the total accumulated quantity,
   * the order is marked COMPLETED and its entry is removed from the incompleteOrders map.
   * If it is not the final delivery, the accumulated quantity is recorded and the method returns,
   * waiting for the following deliveries.
   * @param providerOrder The validated delivery to process
   * @returns {boolean} True if a refilling has been triggered, or false otherwise
   */
  private processOrder(providerOrder: ProviderOrder): Promise<boolean> {
    const orderAccumulatedQuantity: number = this.accumulateOrderIngredients(providerOrder);
    const orderRequiredQuantity: number = providerOrder.order.requiredQuantity;

    if (providerOrder.isFinalOrder) {
      const ingredientStorage = this.findStorage(providerOrder.order.ingredient);
      if (!ingredientStorage) {
        logStorageHandler(StorageHandlerMessages.processOrder.storageNotFound(providerOrder.order.ingredient));
        return Promise.reject(new Error(ErrorMessages.storageNotFound));
      } else {
        const ingredientToRefill = providerOrder.order.ingredient;
        logStorageHandler(StorageHandlerMessages.processOrder.refillTriggered(providerOrder.order.ingredient, orderAccumulatedQuantity));
        return this.refillIngredient(ingredientStorage, ingredientToRefill, orderAccumulatedQuantity).then(() => {
          this.incompleteOrders.delete(providerOrder.order.id);
          providerOrder.order.status = OrderStatus.COMPLETED;
          return true;
        });
      }
    } else {
      logStorageHandler(StorageHandlerMessages.processOrder.partialDelivery(providerOrder.order.ingredient, orderAccumulatedQuantity, orderRequiredQuantity));
      return Promise.resolve(false);
    }
  }

  /**
   * Polls ordersFromProviders every WAIT_FOR_DELIVERY_INTERVAL ms until the next delivery
   * belonging to the given orderId is found, then processes it.
   * This method makes the storage handler independently look for the next delivery,
   * without help from external calls
   * @param orderId The id of the order whose next delivery is being waited for
   * @returns {boolean} True once the final delivery has been processed and the refill triggered
   * @remarks Now it is assumed that a final provider order will always be received
   */
  // private waitForNextDelivery(orderId: string): Promise<boolean> {
  //   return new Promise((resolve, reject) => {
  //     const poll = () => {
  //       console.log("I am in the poll!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!1")
  //       const index = ordersFromProviders.findIndex((po) => po.order.id === orderId);
  //       if (index !== -1) {
  //         const nextDelivery = ordersFromProviders.splice(index, 1)[0]!;
  //         this.processOrder(nextDelivery)
  //           .then((done) => resolve(done))
  //           .catch(reject);
  //       } else {
  //         //next delivery hasn't arrived yet, check again after the interval
  //         setTimeout(poll, WAIT_FOR_DELIVERY_INTERVAL);
  //       }
  //     };
  //     setTimeout(poll, WAIT_FOR_DELIVERY_INTERVAL);
  //   });
  //}
  private waitForNextDelivery(orderId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const poll = () => {
        // first check if the specific order we're waiting for arrived
        const targetIndex = ordersFromProviders.findIndex((providerOrder) => providerOrder.order.id === orderId);
        if (targetIndex !== -1) {
          const nextDelivery = ordersFromProviders.splice(targetIndex, 1)[0]!;
          this.processOrder(nextDelivery)
            .then((done) => {
              if (done) resolve(done);
              else setTimeout(poll, WAIT_FOR_DELIVERY_INTERVAL);
            })
            .catch(reject);
        } else {
          // while waiting, process any other orders that arrived
          if (ordersFromProviders.length > 0) {
            const otherDelivery = ordersFromProviders.shift()!;
            this.processOrder(otherDelivery)
              .then(() => setTimeout(poll, WAIT_FOR_DELIVERY_INTERVAL))
              .catch(reject);
          } else {
            setTimeout(poll, WAIT_FOR_DELIVERY_INTERVAL);
          }
        }
      };
      setTimeout(poll, WAIT_FOR_DELIVERY_INTERVAL);
    });
  }

  /**
   * Accumulates the delivery's sentQuantity until the order's required quantity is met.
   * @param providerOrder The delivery whose quantity will be accumulated
   * @returns {number} The total quantity received so far for this order across all deliveries.
   */
  private accumulateOrderIngredients(providerOrder: ProviderOrder): number {
    const orderId: string = providerOrder.order.id;
    const requiredQuantity: number = providerOrder.order.requiredQuantity;
    const providerSentQuantity: number = providerOrder.sentQuantity;
    const currentAccumulated: number = this.incompleteOrders.get(orderId) || 0;
    const updatedAccumulated: number = currentAccumulated + providerSentQuantity;

    //For now, the extra quantity is ignored and the accumulated quantity will be the required quantity
    if (updatedAccumulated > requiredQuantity) {
      logStorageHandler(StorageHandlerMessages.accumulateOrderIngredients.overflow(orderId, updatedAccumulated, requiredQuantity));
      this.incompleteOrders.set(orderId, requiredQuantity);
      return requiredQuantity;
    }
    this.incompleteOrders.set(orderId, updatedAccumulated);
    return updatedAccumulated;
  }

  /**
   * Finds the storage containing the given ingredient and adds the specified amount to it.
   * @param ingredientToRefill The ingredient to restock
   * @param amount The number of units to add
   * @returns {Storage} The storage that was updated
   * @remarks Assumes the storage exists for the given ingredient, as it is pre-validated in processOrder before this call.
   */
  private refillIngredient(storage: Storage, ingredientToRefill: IngredientName, amount: number): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          storage.addIngredient(ingredientToRefill, amount);
          resolve(true);
        } catch (e) {
          reject(new Error((e as any).message));
        }
      }, REFILL_DELAY)
    })
  }

  /**
   * Finds the storage unit that contains the given ingredient.
   * @param ingredient The ingredient to look up across all managed storages
   * @returns {Storage | undefined} The matching storage, or undefined if none contains the ingredient
   */
  private findStorage(ingredient: IngredientName): Storage | undefined {
    const foundStorage: Storage | undefined =
      this.storages.find((storage) => storage.getStorageIngredients().has(ingredient));
    return foundStorage;
  }
}