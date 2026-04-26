import { describe, expect, test } from '@jest/globals';
import { KitchenTools } from '../src/bzl';
import {
    IngredientState,
    IngredientVariations,
    ToolStatus,
    ToolVariations,
} from '../src/enums/enums';

const kitchenToolsFactory = new KitchenTools();
const mockColor = "#000000"

describe('slicer funcitonality', () => {
    const slicer = kitchenToolsFactory.createTool(ToolVariations.slicer, "Slicer 1");
    test("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error",()=>{
        expect(()=> slicer.setTimer(-5)).toThrow();
        expect(()=> slicer.setTimer(5.5)).toThrow();
        expect((()=> slicer.setTimer(4000000000))).toThrow();
    });
    slicer.setTimer(500);
    slicer.addIngredients([
        {
            productID: '',
            ingredientID:"",
            name: `tomato`,
            quantity: 200,
            ingredientNature: IngredientVariations.raw,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.slicer,
            finalIngredientName: `Sliced Tomatos`,
        },
        {
            productID: '',
            ingredientID:"",
            name: `cucumber`,
            quantity: 100,
            ingredientNature: IngredientVariations.raw,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.slicer,
            finalIngredientName: `Sliced Cucumber`,
        },
        ]);
    test('processes the ingredients that are in the slicer, returns a list of ingredients with a modified quantity, name and state', async () => {
        const result = await slicer.startTool("Salad", mockColor);
        expect(slicer.getStatus()).toBe(ToolStatus.idle);
        expect(result).toEqual([
            {
                productID: '',
                ingredientID:"",
                name: 'Sliced Tomatos',
                quantity: 160,
                ingredientNature: IngredientVariations.raw,
                state: IngredientState.done,
                preparationTime:3000,
                tool:ToolVariations.slicer,
                finalIngredientName: 'Salad',
            },
            {
                productID: '',
                ingredientID:"",
                name: 'Sliced Cucumber',
                quantity: 80,
                ingredientNature: IngredientVariations.raw,
                state: IngredientState.done,
                preparationTime:3000,
                tool:ToolVariations.slicer,
                finalIngredientName: 'Salad',
            },
        ]);
    });
    test('maintaining the slicer resets the number of uses and empties the ingredients list', async () => {
        // @ts-ignore
        slicer['nrOfUse'] = 51;
        await slicer.startTool("Salad", mockColor);
        // @ts-ignore
        expect(slicer['nrOfUse']).toBe(1);
        // @ts-ignore
        expect(slicer['ingredients'].length).toBe(0);
    });
    test('trying to start the slicer while it is working throws an error', () => {
        //@ts-ignore
        slicer['status'] = ToolStatus.working;
        expect(() => slicer.startTool("Salad", mockColor)).toThrow();
    });
});
