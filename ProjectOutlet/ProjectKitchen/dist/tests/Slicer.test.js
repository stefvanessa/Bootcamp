"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const kitchenToolsFactory = new bzl_1.KitchenTools();
const mockColor = "#000000";
(0, globals_1.describe)('slicer funcitonality', () => {
    const slicer = kitchenToolsFactory.createTool(enums_1.ToolVariations.slicer, "Slicer 1");
    (0, globals_1.test)("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error", () => {
        (0, globals_1.expect)(() => slicer.setTimer(-5)).toThrow();
        (0, globals_1.expect)(() => slicer.setTimer(5.5)).toThrow();
        (0, globals_1.expect)((() => slicer.setTimer(4000000000))).toThrow();
    });
    slicer.setTimer(500);
    slicer.addIngredients([
        {
            productID: '',
            ingredientID: "",
            name: `tomato`,
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.raw,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.slicer,
            finalIngredientName: `Sliced Tomatos`,
        },
        {
            productID: '',
            ingredientID: "",
            name: `cucumber`,
            quantity: 100,
            ingredientNature: enums_1.IngredientVariations.raw,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.slicer,
            finalIngredientName: `Sliced Cucumber`,
        },
    ]);
    (0, globals_1.test)('processes the ingredients that are in the slicer, returns a list of ingredients with a modified quantity, name and state', async () => {
        const result = await slicer.startTool("Salad", mockColor);
        (0, globals_1.expect)(slicer.getStatus()).toBe(enums_1.ToolStatus.idle);
        (0, globals_1.expect)(result).toEqual([
            {
                productID: '',
                ingredientID: "",
                name: 'Sliced Tomatos',
                quantity: 160,
                ingredientNature: enums_1.IngredientVariations.raw,
                state: enums_1.IngredientState.done,
                preparationTime: 3000,
                tool: enums_1.ToolVariations.slicer,
                finalIngredientName: 'Salad',
            },
            {
                productID: '',
                ingredientID: "",
                name: 'Sliced Cucumber',
                quantity: 80,
                ingredientNature: enums_1.IngredientVariations.raw,
                state: enums_1.IngredientState.done,
                preparationTime: 3000,
                tool: enums_1.ToolVariations.slicer,
                finalIngredientName: 'Salad',
            },
        ]);
    });
    (0, globals_1.test)('maintaining the slicer resets the number of uses and empties the ingredients list', async () => {
        // @ts-ignore
        slicer['nrOfUse'] = 51;
        await slicer.startTool("Salad", mockColor);
        // @ts-ignore
        (0, globals_1.expect)(slicer['nrOfUse']).toBe(1);
        // @ts-ignore
        (0, globals_1.expect)(slicer['ingredients'].length).toBe(0);
    });
    (0, globals_1.test)('trying to start the slicer while it is working throws an error', () => {
        //@ts-ignore
        slicer['status'] = enums_1.ToolStatus.working;
        (0, globals_1.expect)(() => slicer.startTool("Salad", mockColor)).toThrow();
    });
});
