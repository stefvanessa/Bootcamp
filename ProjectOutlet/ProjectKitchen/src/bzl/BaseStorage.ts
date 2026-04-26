import chalk from 'chalk';
import { ALLOWED_MEAT_INGREDIET_NAMES, ALLOWED_RAW_INGREDIET_NAMES } from '../config/defaultProducts';
import {
    DEFAULT_INGREDIENT_QUANTITY, DEFAULT_STORAGE_STATUS,
    MAX_QUANTITY_TO_TAKE, MIN_QUANTITY_IN_STORAGE, MIN_QUANTITY_TO_TAKE,
    STORAGE_REFILL_TIME
} from '../config/defaultStorageConfig';
import { IngredientState, IngredientVariations, StorageStatus, StorageVariations } from '../enums/enums';
import { ERROR_TAKING_INGREDIENT, INVALID_QUANTITY, STORAGE_REFILLING } from '../errorMessages/storageErrorMessages';
import { FINISHED_REFILLING, STARTING_REFILLING } from '../infoMessages/storageMessages';
import { IngredientType } from '../types/types';
import { StorageMonitorStats } from '../interfaces/interfaces';
import { monitoringMethods } from '../../monitor/monitor';

const DEFAULT_STORAGE_NR_OF_REFILL: number = 0;
const DEFAULT_WHOLE_STORAGE_QUANTITY: number = 0;

export abstract class BaseStorage {
    private storageType: StorageVariations;
    private storageStatus: StorageStatus = DEFAULT_STORAGE_STATUS;
    private ingredientsList: Map<string, number>;
    static globalNrOfRefill: number = DEFAULT_STORAGE_NR_OF_REFILL;
    static globalIngredientsList: Map<string, number> = new Map();
    static wholeStrageQuantity: number = DEFAULT_WHOLE_STORAGE_QUANTITY;

    constructor(storageType: StorageVariations) {
        this.storageType = storageType;
        this.ingredientsList = this.getRefillInventory(storageType);
        this.ingredientsList.forEach((val, key)=>{
            BaseStorage.globalIngredientsList.set(key, val);
            BaseStorage.wholeStrageQuantity += val;
        });
        monitoringMethods.set("Storages", BaseStorage.getStats);
    }

    getStorageState(): StorageStatus {
        return this.storageStatus;
    }

    /**
     * Method for getting the storage variation.
     * @returns {@link StorageVariations} enum value that represents the variation of storage.
     */
    getStorageVariation(): StorageVariations {
        return this.storageType;
    }

    /**
     * @returns an object of type {@link StorageMonitorStats} with information about the storage, used for monitoring.
     */
    static getStats(): StorageMonitorStats {
        return {
            storageNrOfRefill: BaseStorage.globalNrOfRefill,
            storageInventory: BaseStorage.globalIngredientsList,
            wholeStorageQuantity: BaseStorage.wholeStrageQuantity
        }
    }

    /**
     * Method that cheks if the storage is available and needs refilling.
     * @returns true if the storage is available and needs refilling, returns false otherwise.
     */
    needsRefill(): boolean {
        if (this.storageStatus === StorageStatus.available && this.checkQuantity()) {
            return true;
        } else {
            return false;
        }
    }

    /**
     * Method for adding a new ingredient to the storage.
     * Adds the respective ingredient's quantity to the ingredientList.
     * @param ingredient - {@link IngredientType} object that represents the ingredient to be added.
     * @param ingredientType - {@link IngredientVariations} enum value that represnts the type of ingredient to be added.
     * @returns true if the entry has been added sucessfully, returns false if the ingredient cannot be added to the ingredientList.
     * @throws if the storage is currently refilling.
     */
    protected addEntry(ingredient: IngredientType, ingredientType: IngredientVariations): boolean {
        if (this.storageStatus === StorageStatus.available) {
            return this.incrementIngredientQuantity(ingredient, ingredientType);
        } else {
            throw Error("There was an error adding ingredients back to the storage.");
        }
    }

    /**
     * Method for taking an ingredient from the storage.
     * If there isn't enough quantity in the storage, it will be refilled and then the ingredient will be taken.
     * @param name - string representing the name of the ingredient to be taken.
     * @param quantity - intger greater than 0 that represents the number of grams to taken.
     * @param storageVariation - {@link StorageVariations} enum value that represents the type of storage to be taken from.
     * @returns a Promise<boolean> that resolves with true if the ingredient has been taken sucessfully, resolves with false
     * if the ingredient is not in the ingredientList.
     * @throws if the quantity provided is not valid.
     */
    protected async takeFromStorage(name: string, quantity: number, storageVariation: StorageVariations): Promise<void> {
        if (quantity < MAX_QUANTITY_TO_TAKE && quantity > MIN_QUANTITY_TO_TAKE) {
            return this.removeFromStorage(name, quantity, storageVariation)
                .then(() => {})
                .catch(()=>{throw new Error(ERROR_TAKING_INGREDIENT)});
        } else {
            throw new Error(INVALID_QUANTITY);
        }
    }

    /**
     * Method that refills the storage.
     * @param storageVariation - {@link StorageVariations} enum value that represents the type of storage to be refilled.
     * @returns promise that resolves with true if the refill was sucessfull, or with false if the storage is allready refilling.
     * @throws if the storage is currently refilling.
     */
    protected refill(storageVariation: StorageVariations): Promise<boolean> {
        const result: Promise<boolean> = this.startRefilling(storageVariation)
            .then((res) => {
                if (res === true) {
                        console.log(FINISHED_REFILLING);
                    } else {
                        console.log(STORAGE_REFILLING);
                    }
                return res;
            })
            .catch((err) => {
                return false;
            });
        return new Promise<boolean>((res) => {
            console.log(STARTING_REFILLING);
            res(result);
        });
    }

    /**
     * Method that refills the storage.
     * @param storageType - {@link storageType} enum value that represents the type of storage to be refilled.
     * @returns a Promise<boolean> that resolves with true if the refill was sucessfull.
     * @throws if the storage is currently refilling.
     */
    private startRefilling(storageType: StorageVariations): Promise<boolean> {
        if (this.storageStatus === StorageStatus.available) {
            this.storageStatus = StorageStatus.refilling;
            return this.startRefillingProcess(storageType);
        } else {
            return Promise.reject(false);
        }
    }

    /**
     * Function that starts the refill process.
     * Refills the storage based on the storageType param with predetermined ingredients and quantities(see config).
     * @param storageType - {@link StorageVariations} enum value that represents the type of storage to be refilled.
     * @returns a Promise<boolean> that resolves with true after the storage has been refilled.
     */
    private startRefillingProcess(storageType: StorageVariations): Promise<boolean> {
        const refillInventory: Map<string, number> = this.getRefillInventory(storageType);
        setTimeout(()=>{
            console.log(chalk.bold(storageType + " starts being refilled..."))
        },0)
        return new Promise<boolean>((res, rej) => {
            try {
                setTimeout(() => {
                    this.ingredientsList.forEach((value, key) => {
                        const ingredientRefillQuantity = refillInventory.get(key) || DEFAULT_INGREDIENT_QUANTITY;
                        this.ingredientsList.set(key, ingredientRefillQuantity);
                    });
                    this.storageStatus = StorageStatus.available;
                    BaseStorage.globalNrOfRefill++;
                    this.ingredientsList.forEach((val, key)=>{
                        BaseStorage.globalIngredientsList.set(key, val);
                    });
                    BaseStorage.wholeStrageQuantity = 0;
                    BaseStorage.globalIngredientsList.forEach((val, key)=>{
                        BaseStorage.wholeStrageQuantity += val;
                    })
                    res(true);
                }, STORAGE_REFILL_TIME);
            } catch(err) {
                rej(false);
            }
        });
    }

    /**
     * Method for getting the list of ingriedients with which the storage will be refilled
     * @param storageType - {@link StorageVariations} enum value that represents the type of storage that will be
     * refilled
     * @returns a Map<string, number> containing the name of the ingredient along with their quantity.
     */
    private getRefillInventory(storageType: StorageVariations): Map<string,number> {
        let refillInventory: Map<string,number>;
        if (storageType === StorageVariations.raw) {
            refillInventory = new Map<string,number>;
            ALLOWED_RAW_INGREDIET_NAMES.forEach((name)=>{
                refillInventory.set(name, DEFAULT_INGREDIENT_QUANTITY);
            });
        } else {
            refillInventory = new Map<string,number>;
            ALLOWED_MEAT_INGREDIET_NAMES.forEach((name)=>{
                refillInventory.set(name, DEFAULT_INGREDIENT_QUANTITY);
            });
        }
        return refillInventory;
    }

    /**
     * Method for removing an existing ingredient from the storage.
     * Searches the list of ingredients withing the storage and decrements their quantity based on the `quantity` param.
     * If the storage needs refilling it will be refilled, after that the search will begin.
     * @param name - string representing the name of the ingredient to be removed.
     * @param quantity - integer greater than 0 that represents the quantity(in grams) of the ingredient.
     * @returns a Promise<boolean> that resolves with true if the ingredient has been found and there is enough quantity to be removed
     * , resolves with false if the ingredient is not found.
     */
    private removeFromStorage(name: string, quantity: number, storageType: StorageVariations): Promise<boolean> {
        if (this.ingredientsList.has(name)) {
            if (quantity <= this.ingredientsList.get(name)!) {
                this.decrementIngredientQuantity(name, quantity);
                return new Promise<boolean>((res) => res(true));
            } else if (quantity >= this.ingredientsList.get(name)! && DEFAULT_INGREDIENT_QUANTITY - quantity >= 0){
                const result: Promise<boolean> = this.startRefilling(storageType)
                    .then((res) => {
                        console.log(chalk.bold(storageType + " has finished being refilled."))
                        this.decrementIngredientQuantity(name, quantity);
                        return res;
                    })
                    .catch(() => {
                        return false;
                });
                return new Promise<boolean>((res)=>res(result));
            }
            return Promise.reject(false)
        } else {
            return Promise.reject(false);
        }
    }

    /**
     * Method that decrements the quantity of the matching ingredient from the ingredientList.
     * @param name - string representing the name of the ingredient.
     * @param quantity - number representing how much of the ingredient will be removed.
     * @returns true after the ingredient have been modified.
     */
    private decrementIngredientQuantity(name: string, quantity: number): boolean {
        const finalQuantity = this.ingredientsList.get(name)! - quantity;
        this.ingredientsList.set(name, finalQuantity);
        this.ingredientsList.forEach((val, key)=>{
            BaseStorage.globalIngredientsList.set(key, val);
        })
        BaseStorage.wholeStrageQuantity = 0;
        BaseStorage.globalIngredientsList.forEach((val, key)=>{
            BaseStorage.wholeStrageQuantity += val;
        })
        return true;
    }

    /**
     * Method that increments the quantity of the matching ingredient from the ingredientList.
     * @param ingredient - {@link IngredientType} object that represents the ingredient of which we want to increment the quantity.
     * @param ingredientType - {@link IngredientVariations} enum value that represents the type of the ingredient.
     * @returns true if the quantity has been incremented sucessfully, returns false if the ingredient is not valid.
     */
    private incrementIngredientQuantity(ingredient: IngredientType, ingredientType: IngredientVariations): boolean {
        if (ingredient.ingredientNature === ingredientType) {
            if (
                ingredient.state === IngredientState.inProgress ||
                ingredient.state === IngredientState.takenFromTheStorage ||
                ingredient.state === IngredientState.abandoned
            ){
                if (this.ingredientsList.has(ingredient.name)) {
                    const finalQuantity = this.ingredientsList.get(ingredient.name)! + ingredient.quantity;
                    this.ingredientsList.set(ingredient.name, finalQuantity);
                } else {
                    this.ingredientsList.set(ingredient.name, ingredient.quantity);
                }
                this.ingredientsList.forEach((val, key)=>{
                    BaseStorage.globalIngredientsList.set(key, val);
                })
                BaseStorage.wholeStrageQuantity = 0;
                BaseStorage.globalIngredientsList.forEach((val, key)=>{
                    BaseStorage.wholeStrageQuantity += val;
                })
                return true;
            } else {
                return false;
            }
        } else {
            return false;
        }
    }

    /**
     * Method for checking if the quantity of at least one ingredient is less than allowed.
     * @returns true if the quantity is less than the MIN_INGREDIENT_QUANTITY(see config), otherwise return false.
     */
    private checkQuantity(): boolean {
        let result = false;
        this.ingredientsList.forEach((quantity) => {
            if (quantity < MIN_QUANTITY_IN_STORAGE) {
                result = true;
            }
        });
        return result;
    }
}
