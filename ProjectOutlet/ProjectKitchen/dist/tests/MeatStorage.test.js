"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const enums_1 = require("../src/enums/enums");
const bzl_1 = require("../src/bzl");
const storageErrorMessages_1 = require("../src/errorMessages/storageErrorMessages");
const defaultProducts_1 = require("../src/config/defaultProducts");
const defaultStorageConfig_1 = require("../src/config/defaultStorageConfig");
const defaultIngredients = new Map();
defaultProducts_1.ALLOWED_MEAT_INGREDIET_NAMES.forEach((name) => {
    defaultIngredients.set(name, defaultStorageConfig_1.DEFAULT_INGREDIENT_QUANTITY);
});
const storageFactory = new bzl_1.Storage();
(0, globals_1.describe)('meat storage instantiation', () => {
    const meatStorage = storageFactory.createStorage(enums_1.StorageVariations.meat);
    (0, globals_1.test)('creating a new storage will fill the storage with ingredients', () => {
        // @ts-ignore
        (0, globals_1.expect)(meatStorage['storageStatus']).toBe(enums_1.StorageStatus.available);
        // @ts-ignore
        (0, globals_1.expect)(meatStorage['ingredientsList']).toEqual(defaultIngredients);
    });
});
(0, globals_1.describe)('meat storage functionality', () => {
    const meatStorage = storageFactory.createStorage(enums_1.StorageVariations.meat);
    (0, globals_1.test)('the storage will refill if we take a quantity, that is bigger than the quantity in the storage', async () => {
        const ingrToTake = "chicken";
        const quantToTake = 2400;
        const ingredientsAfterTaking = new Map(defaultIngredients);
        const remainingQuantity = defaultStorageConfig_1.DEFAULT_INGREDIENT_QUANTITY - quantToTake;
        ingredientsAfterTaking.set(ingrToTake, remainingQuantity);
        await meatStorage.takeFromStorage(ingrToTake, quantToTake);
        // @ts-ignore
        (0, globals_1.expect)(meatStorage['ingredientsList']).toEqual(ingredientsAfterTaking);
    });
    (0, globals_1.test)('refilling the storage will restore the quantity of ingredients to the default values(see config)', async () => {
        await meatStorage.refill();
        // @ts-ignore
        (0, globals_1.expect)(meatStorage['ingredientsList']).toEqual(defaultIngredients);
    });
    (0, globals_1.test)('trying to remove a negative quantity, or a quantity that is bigger than the maximum treshold will throw an error', () => {
        (0, globals_1.expect)(() => meatStorage.takeFromStorage('chicken', defaultStorageConfig_1.MAX_QUANTITY_TO_TAKE)).toThrow();
        (0, globals_1.expect)(() => meatStorage.takeFromStorage('chicken', defaultStorageConfig_1.MIN_QUANTITY_TO_TAKE)).toThrow();
    });
    (0, globals_1.test)('the storage keeps track of the added ingredients', () => {
        const ingrToAdd = "shrimp";
        const quantToAdd = 150;
        const ingredientsAfterAdding = new Map(defaultIngredients);
        ingredientsAfterAdding.set(ingrToAdd, quantToAdd);
        const ingredient = {
            productID: '',
            ingredientID: "",
            name: 'shrimp',
            quantity: 150,
            ingredientNature: enums_1.IngredientVariations.meat,
            state: enums_1.IngredientState.takenFromTheStorage,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.none,
            finalIngredientName: 'Grilled Shrimp',
        };
        meatStorage.addEntry(ingredient);
        // @ts-ignore
        (0, globals_1.expect)(meatStorage['ingredientsList']).toEqual(ingredientsAfterAdding);
    });
    (0, globals_1.test)('adding an existing ingredient will increase its quantity', () => {
        const ingrToAdd = "chicken";
        const quantToAdd = 200;
        const secondIngrToAdd = "shrimp";
        const secondQuantToAdd = 150;
        const ingredientsAfterAdding = new Map(defaultIngredients);
        const newQuant = ingredientsAfterAdding.get(ingrToAdd) + quantToAdd;
        ingredientsAfterAdding.set(secondIngrToAdd, secondQuantToAdd);
        ingredientsAfterAdding.set(ingrToAdd, newQuant);
        const ingredient = {
            productID: '',
            ingredientID: "",
            name: 'chicken',
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.meat,
            state: enums_1.IngredientState.takenFromTheStorage,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.none,
            finalIngredientName: 'Fried Chicken Strips',
        };
        meatStorage.addEntry(ingredient);
        // @ts-ignore
        (0, globals_1.expect)(meatStorage['ingredientsList']).toEqual(ingredientsAfterAdding);
    });
    (0, globals_1.test)('testing if adding an invalid ingredient returns false', () => {
        const ingredient = {
            productID: '',
            ingredientID: "",
            name: 'Tomato',
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.raw,
            state: enums_1.IngredientState.takenFromTheStorage,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.none,
            finalIngredientName: 'Sliced Tomato',
        };
        const res = meatStorage.addEntry(ingredient);
        (0, globals_1.expect)(res).toBe(false);
    });
    (0, globals_1.test)("trying to take an ingredient that is not in the storage throws an error", () => {
        meatStorage.takeFromStorage("tomatoes", 200)
            .catch((err) => {
            (0, globals_1.expect)(err).toEqual(new Error(storageErrorMessages_1.ERROR_TAKING_INGREDIENT));
        });
    });
});
