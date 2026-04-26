import { describe, expect, test } from '@jest/globals';
import { KitchenTools } from '../src/bzl';
import {
    IngredientState,
    IngredientVariations,
    ToolStatus,
    ToolVariations,
} from '../src/enums/enums';
import { UNAVAILABLE_TOOL } from '../src/errorMessages/toolErrorMessages';

const kitchenToolsFactory = new KitchenTools();
const mockColor = "#000000"

describe('stove functionality', () => {
    const stove = kitchenToolsFactory.createTool(ToolVariations.stove, "Stove 1");
    test("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error",()=>{
        expect(()=> stove.setTimer(-5)).toThrow();
        expect(()=> stove.setTimer(5.5)).toThrow();
        expect((()=> stove.setTimer(4000000000))).toThrow();
    });
    stove.setTimer(500);
    stove.addIngredients([
        {
            productID: '',
            ingredientID:"",
            name: `Crispy Chicken`,
            quantity: 200,
            ingredientNature: IngredientVariations.meat,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.stove,
            finalIngredientName: `Fried Crispy Chicken`,
        },
        {
            productID: '',
            ingredientID:"",
            name: `Crispy Chicken`,
            quantity: 200,
            ingredientNature: IngredientVariations.meat,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.stove,
            finalIngredientName: `Fried Crispy Chicken`,
        },
    ]);
    test('processes the ingredients that are on the stove, returns a list of ingredients with a modified quantity, name and state', async () => {
        await stove.startTool("Fries and Crispy Chicken", mockColor).then((res) => {
            expect(stove.getStatus()).toBe(ToolStatus.idle);
            expect(res).toEqual([
                {
                    productID: '',
                    ingredientID:"",
                    name: `Fried Crispy Chicken`,
                    quantity: 190,
                    ingredientNature: IngredientVariations.meat,
                    state: IngredientState.done,
                    preparationTime:3000,
                    tool:ToolVariations.stove,
                    finalIngredientName: "Fries and Crispy Chicken",
                },
                {
                    productID: '',
                    ingredientID:"",
                    name: `Fried Crispy Chicken`,
                    quantity: 190,
                    ingredientNature: IngredientVariations.meat,
                    state: IngredientState.done,
                    preparationTime:3000,
                    tool:ToolVariations.stove,
                    finalIngredientName: "Fries and Crispy Chicken",
                },
            ]);
        });
    });
    test('maintaining the stove resets the number of uses and empties the ingredients list', async () => {
        //@ts-ignore
        stove['nrOfUse'] = 51;
        await stove.startTool("Fries and Crispy Chicken", mockColor);
        //@ts-ignore
        expect(stove['nrOfUse']).toBe(1);
        //@ts-ignore
        expect(stove['ingredients'].length).toBe(0);
    });
    test("trying to add an ingredient to the tool, while it is working throws an error",()=>{
        //@ts-ignore
        stove["status"] = ToolStatus.working;
        expect(()=> stove.addIngredients([
            {
                productID: '',
                ingredientID:"",
                name: `Crispy Chicken`,
                quantity: 200,
                ingredientNature: IngredientVariations.meat,
                state: IngredientState.inProgress,
                preparationTime:3000,
                tool:ToolVariations.stove,
                finalIngredientName: `Fried Crispy Chicken`,
        }])).toThrow();
    });
    test('trying to start the stove while it is working throws an error', () => {
    //@ts-ignore
    stove['status'] = ToolStatus.working;
    expect(()=> stove.startTool("Fries and Crispy Chicken", mockColor)).toThrow();
    })
});
