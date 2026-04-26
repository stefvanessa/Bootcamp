import { StorageStatus, StorageVariations, ToolStatus } from '../enums/enums';
import { IngredientType } from '../types/types';

/**
 * Interface implemented by {@link BaseTools} class for adding timer functionality to the tools.
 */
export interface IAutomatic {
    /**
     * Method for setting the timer variable.
     * @param timer - interger greater than 0 that represents the number of miliseconds for the timer to be set.
     * @returns true if the timer has been set successfully.
     * @throws if the number passed as param is not valid.
     */
    setTimer: (timer: number) => boolean;
    /**
     * Method for getting the timer variable.
     * @returns integer greater than 0 that represents the timer set to the tool.
     */
    getTimer: () => number;
}

/**
 * Interface implemented by all storages for adding factory functionality to the {@link Storage} class.
 */
export interface IStorage {
    getStorageState: () => StorageStatus;
    /**
     * Method for getting the storage variation.
     * @returns {@link StorageVariations} enum value that represents the variation of storage.
     */
    getStorageVariation: () => StorageVariations;
    /**
     * Method for adding a new ingredient to the storage.
     * Adds the respective ingredient's quantity to the ingredientList.
     * @param ingredient - {@link Ingredient} object that represents the ingredient to be added.
     * @returns true if the entry has been added sucessfully, returns false if the ingredient cannot be added to the ingredientList.
     * @throws if the storage is currently refilling.
     */
    addEntry: (ingredient: IngredientType) => boolean;
    /**
     * Method for taking an ingredient from the storage.
     * If there isn't enough quantity in the storage, it will be refilled and then the ingredient will be taken.
     * @param name - string representing the name of the ingredient to be taken.
     * @param quantity - intger greater than 0 that represents the number of grams to taken.
     * @returns a Promise<boolean that resolves with true if the ingredient has been taken sucessfully, resolves with false
     * if the ingredient is not in the ingredientList.
     * @throws if the quantity provided is not valid.
     */
    takeFromStorage: (name: string, quantity: number) => Promise<void>;
    /**
     * Method that refills the storage.
     * @returns promise that resolves with true if the refill was sucessfull, or with false if the storage is allready refilling.
     * @throws if the storage is currently refilling.
     */
    refill: () => Promise<boolean>;
    /**
     * Method for checking if the storage instance needs refilling.
     * @returns true if the storage instance needs refilling and is not currently refilling, returns false otherwise.
     */
    needsRefill: () => boolean;
}

/**
 * Interface that extends {@link Automatic} interface.
 * Implemented by all tools for adding factory functionality to the {@link KitchenTools} class.
 */
export interface ITool extends IAutomatic {
    /**
     * Method that starts processing the ingredients that are in the tool.
     * @param expectedFinalName - string representing the name of the final ingredient which will contain the processed ingredients.
     * @returns a Promise<IngredientType[]> that represents an array of {@link IngredientType} objects.
     */
    startTool: (expectedFinalName: string, chefColor: string) => Promise<IngredientType[]>;
    /**
     * Method for adding ingredients to the tool.
     * @param ingredients - {@link IngredientType} object array that represents the ingredients that will be added to the tool.
     * @returns true after the ingredients have been added to the tool.
     */
    addIngredients: (ingredients: IngredientType[]) => boolean;
    /**
     * Method for getting the current status of the tool.
     * @returns {@link ToolStatus} enum value that represents the current status of the tool.
     */
    getStatus: () => ToolStatus;
}

/**
 * Interface that represents an object with information about a tool, used for monitorisation
 */
export interface ToolMonitorStats {
    toolNrOfUse: number,
    toolNrOfMaintain: number
}

/**
 * Interface that represents an object with information about a storage, used for monitorisation
 */
export interface StorageMonitorStats {
    storageNrOfRefill: number,
    storageInventory: Map<string, number>,
    wholeStorageQuantity: number
}
export interface IChefStats{
    nrOfCompletedOrders: number,
    nrOfChefExpiredOrders: number,
    nrOfInProgressOrders: number,
    nrOfDoneProducts: number
}

export interface INewOrderQueueStats{
    nrOfOrders: number,
    nrOfNewOrders: number,
    nrOfExpiredOrders: number
}

export interface IChefPoolStats{
    nrOfIdleChefs: number,
    nrOfChefs: number,
    nrOfBusyChefs: number
}

export interface ICompletedOrderQueueStats{
    nrOfCompletedOrders: number,
    nrOfAbandonedOrders: number
}