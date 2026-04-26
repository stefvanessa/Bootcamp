import { describe, expect, test } from '@jest/globals';
import { KitchenTools } from '../src/bzl';
import {
    IngredientState,
    IngredientVariations,
    ToolStatus,
    ToolVariations,
} from '../src/enums/enums';

/**
 * Creating a new instance of KitchenTools to be used as a factory.
 */
const kitchenToolsFactory = new KitchenTools();
const mockColor = "#000000"

describe('grill functionality', () => {
    const grill = kitchenToolsFactory.createTool(ToolVariations.grill, "Grill 1");
    test("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error",()=>{
        expect(()=> grill.setTimer(-5)).toThrow();
        expect(()=> grill.setTimer(5.5)).toThrow();
        expect((()=> grill.setTimer(4000000000))).toThrow();
    });
    grill.setTimer(500);
    grill.addIngredients([
        {
            productID: "",
            ingredientID:"",
            name: `Chicken Breast`,
            quantity: 200,
            ingredientNature: IngredientVariations.meat,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.grill,
            finalIngredientName: `Grilled Chicken Breast`,
        },
        {
            productID: "",
            ingredientID:"",
            name: `Chicken Breast`,
            quantity: 200,
            ingredientNature: IngredientVariations.meat,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.grill,
            finalIngredientName: `Grilled Chicken Breast`,
        },
    ]);
    test('processes the ingredients that are on the grill, returns a list of ingredients with a modified quantity, name and state', async () => {
        await grill.startTool("Mashed Potatos and Chicken Breast", mockColor).then((res) => {
            expect(grill.getStatus()).toBe(ToolStatus.idle);
            expect(res).toEqual([
                {
                productID: "",
                ingredientID:"",
                name: `Grilled Chicken Breast`,
                quantity: 150,
                ingredientNature: IngredientVariations.meat,
                state: IngredientState.done,
                preparationTime: 3000,
                tool: ToolVariations.grill,
                finalIngredientName: `Mashed Potatos and Chicken Breast`,
                },
                {
                productID: "",
                ingredientID:"",
                name: `Grilled Chicken Breast`,
                quantity: 150,
                ingredientNature: IngredientVariations.meat,
                state: IngredientState.done,
                preparationTime: 3000,
                tool: ToolVariations.grill,
                finalIngredientName: `Mashed Potatos and Chicken Breast`,
                },
            ]);
        });
    });
    test('maintaining the grill resets the number of uses and empties the ingredients list', async () => {
        //@ts-ignore
        grill['nrOfUse'] = 51;
        await grill.startTool("Mashed Potatos and Chicken Breast", mockColor);
        //@ts-ignore
        expect(grill['nrOfUse']).toBe(1);
        //@ts-ignore
        expect(grill['ingredients'].length).toBe(0);
    });
    test('trying to start the grill while it is working throws an error', () => {
        //@ts-ignore
        grill['status'] = ToolStatus.working;
        expect(() => grill.startTool("Mashed Potatos and Chicken Breast",  mockColor)).toThrow();
    });
    test("trying to add an ingredient to the tool, while it is working throws an error",()=>{
        //@ts-ignore
        grill["status"] = ToolStatus.working;
        expect(()=> grill.addIngredients([
            {
                productID: "",
                ingredientID:"",
                name: `Chicken Breast`,
                quantity: 200,
                ingredientNature: IngredientVariations.meat,
                state: IngredientState.takenFromTheStorage,
                preparationTime:3000,
                tool:ToolVariations.grill,
                finalIngredientName: `Grilled Chicken Breast`,
            }])).toThrow();
    });
});
