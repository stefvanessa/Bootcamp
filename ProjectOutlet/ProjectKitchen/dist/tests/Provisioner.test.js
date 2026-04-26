"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const defaultProducts_1 = require("../src/config/defaultProducts");
const defaultStorageConfig_1 = require("../src/config/defaultStorageConfig");
jest.useFakeTimers();
(0, globals_1.beforeAll)(async () => {
    await rawStorage.takeFromStorage('tomatoes', defaultStorageConfig_1.DEFAULT_STORAGE_REFILL_TIME - 100);
});
const storageFactory = new bzl_1.Storage();
const rawStorage = storageFactory.createStorage(enums_1.StorageVariations.raw);
const provisioner = new bzl_1.Provisioner(200);
(0, globals_1.describe)('provisioner functionality', () => {
    (0, globals_1.test)('the provisioner periodically checks the storage and refills it when needed', async () => {
        const defaultIngredients = new Map();
        defaultProducts_1.ALLOWED_RAW_INGREDIET_NAMES.forEach((name) => {
            defaultIngredients.set(name, defaultStorageConfig_1.DEFAULT_INGREDIENT_QUANTITY);
        });
        provisioner.startCheckingStorage(rawStorage, "raw");
        jest.advanceTimersByTime(defaultStorageConfig_1.DEFAULT_STORAGE_REFILL_TIME);
        await Promise.resolve();
        //@ts-ignore
        (0, globals_1.expect)(rawStorage['ingredientsList']).toEqual(defaultIngredients);
    });
});
