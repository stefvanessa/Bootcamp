import { beforeAll, describe, expect, test } from '@jest/globals';
import { Provisioner, Storage } from '../src/bzl';
import { StorageVariations } from '../src/enums/enums';
import { ALLOWED_RAW_INGREDIET_NAMES } from '../src/config/defaultProducts';
import { DEFAULT_INGREDIENT_QUANTITY, DEFAULT_STORAGE_REFILL_TIME } from '../src/config/defaultStorageConfig';

jest.useFakeTimers();

beforeAll(async () => {
    await rawStorage.takeFromStorage('tomatoes', DEFAULT_STORAGE_REFILL_TIME - 100);
});

const storageFactory = new Storage();
const rawStorage = storageFactory.createStorage(StorageVariations.raw);
const provisioner = new Provisioner(200);
describe('provisioner functionality', () => {
    test('the provisioner periodically checks the storage and refills it when needed', async () => {
        const defaultIngredients = new Map<string,number>();
        ALLOWED_RAW_INGREDIET_NAMES.forEach((name)=>{
            defaultIngredients.set(name, DEFAULT_INGREDIENT_QUANTITY);
        });
        provisioner.startCheckingStorage(rawStorage, "raw");
        jest.advanceTimersByTime(DEFAULT_STORAGE_REFILL_TIME);
        await Promise.resolve();
        //@ts-ignore
        expect(rawStorage['ingredientsList']).toEqual(defaultIngredients);
    });
});
