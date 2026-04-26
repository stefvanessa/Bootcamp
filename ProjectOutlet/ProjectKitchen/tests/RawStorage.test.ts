import { describe, expect, test } from '@jest/globals';
import {
    IngredientState,
    IngredientVariations,
    StorageStatus,
    StorageVariations,
    ToolVariations,
} from '../src/enums/enums';
import { IngredientType } from '../src/types/types';
import { Storage } from '../src/bzl';
import { ERROR_TAKING_INGREDIENT } from '../src/errorMessages/storageErrorMessages';
import { ALLOWED_RAW_INGREDIET_NAMES } from '../src/config/defaultProducts';
import { DEFAULT_INGREDIENT_QUANTITY, MAX_QUANTITY_TO_TAKE, MIN_QUANTITY_TO_TAKE } from '../src/config/defaultStorageConfig';

const defaultIngredients = new Map<string,number>();
ALLOWED_RAW_INGREDIET_NAMES.forEach((name)=>{
    defaultIngredients.set(name,DEFAULT_INGREDIENT_QUANTITY);
});

const storageFactory = new Storage();
describe('raw storage instantiation', () => {
    const rawStorage = storageFactory.createStorage(StorageVariations.raw);
    test('creating a new storage will fill the storage with ingredients', () => {
        //@ts-ignore
        expect(rawStorage['storageStatus']).toBe(StorageStatus.available);
        //@ts-ignore
        expect(rawStorage['ingredientsList']).toEqual(defaultIngredients);
    });
});
describe('raw storage functionality', () => {
    const rawStorage = storageFactory.createStorage(StorageVariations.raw);
    test('the storage will refill if we take a quantity, that is bigger than the quantity in the storage', async () => {
        const ingrToTake = 'tomatoes';
        const quantToTake = 2400;
        const ingredientsAfterTaking = new Map(defaultIngredients);
        const remainingQuantity = DEFAULT_INGREDIENT_QUANTITY - quantToTake;
        ingredientsAfterTaking.set(ingrToTake, remainingQuantity);
        
        await rawStorage.takeFromStorage(ingrToTake, quantToTake);
        // @ts-ignore
        expect(rawStorage['ingredientsList']).toEqual(ingredientsAfterTaking);
    });
    test('refilling the storage will restore the quantity of ingredients to the default values(see config)', async () => {
        await rawStorage.refill();
        // @ts-ignore
        expect(rawStorage['ingredientsList']).toEqual(defaultIngredients);
    });
    test('trying to remove a negative quantity, or a quantity that is bigger than the maximum treshold will throw an error', () => {
        expect(() => rawStorage.takeFromStorage('tomato', MAX_QUANTITY_TO_TAKE)).toThrow();
        expect(() => rawStorage.takeFromStorage('tomato', MIN_QUANTITY_TO_TAKE)).toThrow();
    });
    test('the storage keeps track of the added ingredients', () => {
        const ingrToAdd = "carrot";
        const quantToAdd = 150;
        const ingredientsAfterAdding = new Map(defaultIngredients);
        ingredientsAfterAdding.set(ingrToAdd, quantToAdd);
        const ingredient: IngredientType = {
            productID: '',
            ingredientID:"",
            name: 'carrot',
            quantity: 150,
            ingredientNature: IngredientVariations.raw,
            state: IngredientState.takenFromTheStorage,
            preparationTime:3000,
            tool:ToolVariations.none,
            finalIngredientName: 'Sliced Carrot',
        };
        rawStorage.addEntry(ingredient);
        // @ts-ignore
        expect(rawStorage['ingredientsList']).toEqual(ingredientsAfterAdding);
    });
    test('adding an existing ingredient will increase its quantity', () => {
        const ingrToAdd = "tomatoes";
        const quantToAdd = 200;
        const secondIngrToAdd = "carrot";
        const secondQuantToAdd = 150;
        const ingredientsAfterAdding = new Map(defaultIngredients);
        const newQuant = ingredientsAfterAdding.get(ingrToAdd)! + quantToAdd;
        ingredientsAfterAdding.set(secondIngrToAdd, secondQuantToAdd);
        ingredientsAfterAdding.set(ingrToAdd, newQuant);
        const ingredient: IngredientType = {
            productID: '',
            ingredientID:"",
            name: 'tomatoes',
            quantity: 200,
            ingredientNature: IngredientVariations.raw,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.none,
            finalIngredientName: 'Sliced Tomato',
        };
        rawStorage.addEntry(ingredient);
        // @ts-ignore
        expect(rawStorage['ingredientsList']).toEqual(ingredientsAfterAdding);
    });
    test('adding an invalid element returns false', () => {
        const ingredient: IngredientType = {
            productID: '',
            ingredientID:"",
            name: 'Chicken Strips',
            quantity: 200,
            ingredientNature: IngredientVariations.meat,
            state: IngredientState.takenFromTheStorage,
            preparationTime:3000,
            tool:ToolVariations.none,
            finalIngredientName: 'Fried Chicken Strips',
        };
        const res = rawStorage.addEntry(ingredient);
        expect(res).toBe(false);
    });
    test("trying to take an ingredient that is not in the storage throws an error", ()=>{
        rawStorage.takeFromStorage("tomatoes",200)
            .catch((err)=>{
                expect(err).toEqual(new Error(ERROR_TAKING_INGREDIENT));
            })
    });
});
