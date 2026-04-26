"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const mockColor = "#000000";
const kitchenToolsFactory = new bzl_1.KitchenTools();
(0, globals_1.describe)('mixer functionality', () => {
    const mixer = kitchenToolsFactory.createTool(enums_1.ToolVariations.mixer, "Mixer 1");
    (0, globals_1.test)("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error", () => {
        (0, globals_1.expect)(() => mixer.setTimer(-5)).toThrow();
        (0, globals_1.expect)(() => mixer.setTimer(5.5)).toThrow();
        (0, globals_1.expect)((() => mixer.setTimer(4000000000))).toThrow();
    });
    mixer.setTimer(500);
    mixer.addIngredients([
        {
            productID: '',
            ingredientID: "",
            name: `tomato`,
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.raw,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.mixer,
            finalIngredientName: `Guacamole`,
        },
        {
            productID: '',
            ingredientID: "",
            name: `avocado`,
            quantity: 100,
            ingredientNature: enums_1.IngredientVariations.raw,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.mixer,
            finalIngredientName: `Guacamole`,
        },
    ]);
    (0, globals_1.test)('processes the ingredients that are in the mixer, returns a new ingredient with a modified quantity, name and state', async () => {
        await mixer.startTool("Toast and Guac", mockColor).then((res) => {
            (0, globals_1.expect)(mixer.getStatus()).toBe(enums_1.ToolStatus.idle);
            (0, globals_1.expect)(res).toEqual([
                {
                    productID: '',
                    ingredientID: "",
                    name: 'Guacamole',
                    quantity: 300,
                    ingredientNature: enums_1.IngredientVariations.raw,
                    state: enums_1.IngredientState.done,
                    preparationTime: 3000,
                    tool: enums_1.ToolVariations.mixer,
                    finalIngredientName: 'Toast and Guac',
                },
            ]);
        });
    });
    (0, globals_1.test)('whhen enteng maintaince the mixer resets the number of uses and empties the ingredients list', async () => {
        //@ts-ignore
        mixer['nrOfUse'] = 51;
        await mixer.startTool("Toast and Guac", mockColor);
        //@ts-ignore
        (0, globals_1.expect)(mixer['nrOfUse']).toBe(1);
        //@ts-ignore
        (0, globals_1.expect)(mixer['ingredients'].length).toBe(0);
    });
    (0, globals_1.test)('trying to start the mixer while it is working, throws an error', () => {
        //@ts-ignore
        mixer['status'] = enums_1.ToolStatus.working;
        (0, globals_1.expect)(() => mixer.startTool("Toast and Guac", mockColor)).toThrow();
    });
});
