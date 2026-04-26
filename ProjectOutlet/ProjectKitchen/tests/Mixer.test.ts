import { describe, expect, test } from '@jest/globals';
import { KitchenTools } from '../src/bzl';
import {
    IngredientState,
    IngredientVariations,
    ToolStatus,
    ToolVariations,
} from '../src/enums/enums';
import { INGREDIENTS_DONT_MATCH } from '../src/errorMessages/chefErrorMessages';
import { preProcessFile } from 'typescript';

const mockColor = "#000000"

const kitchenToolsFactory = new KitchenTools();
describe('mixer functionality', () => {
    const mixer = kitchenToolsFactory.createTool(ToolVariations.mixer, "Mixer 1");
    test("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error",()=>{
        expect(()=> mixer.setTimer(-5)).toThrow();
        expect(()=> mixer.setTimer(5.5)).toThrow();
        expect((()=> mixer.setTimer(4000000000))).toThrow();
    });
    mixer.setTimer(500);
    mixer.addIngredients([
        {
            productID: '',
            ingredientID:"",
            name: `tomato`,
            quantity: 200,
            ingredientNature: IngredientVariations.raw,
            state: IngredientState.inProgress,
            preparationTime:3000,
            tool:ToolVariations.mixer,
            finalIngredientName: `Guacamole`,
        },
        {
            productID: '',
            ingredientID:"",
            name: `avocado`,
            quantity: 100,
            ingredientNature: IngredientVariations.raw,
            state: IngredientState.inProgress,
            preparationTime: 3000,
            tool:ToolVariations.mixer,
            finalIngredientName: `Guacamole`,
        },
    ]);
    test('processes the ingredients that are in the mixer, returns a new ingredient with a modified quantity, name and state', async () => {
        await mixer.startTool("Toast and Guac", mockColor).then((res) => {
            expect(mixer.getStatus()).toBe(ToolStatus.idle);
            expect(res).toEqual([
                {
                    productID: '',
                    ingredientID:"",
                    name: 'Guacamole',
                    quantity: 300,
                    ingredientNature: IngredientVariations.raw,
                    state: IngredientState.done,
                    preparationTime: 3000,
                    tool:ToolVariations.mixer,
                    finalIngredientName: 'Toast and Guac',
                },
            ]);
        });
    });
    test('whhen enteng maintaince the mixer resets the number of uses and empties the ingredients list', async () => {
        //@ts-ignore
        mixer['nrOfUse'] = 51;
        await mixer.startTool("Toast and Guac", mockColor);
        //@ts-ignore
        expect(mixer['nrOfUse']).toBe(1);
        //@ts-ignore
        expect(mixer['ingredients'].length).toBe(0);
    });
    test('trying to start the mixer while it is working, throws an error', () => {
        //@ts-ignore
        mixer['status'] = ToolStatus.working;
        expect(() => mixer.startTool("Toast and Guac", mockColor)).toThrow();
    });
});
