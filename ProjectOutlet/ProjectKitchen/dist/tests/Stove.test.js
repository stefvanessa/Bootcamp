"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const kitchenToolsFactory = new bzl_1.KitchenTools();
const mockColor = "#000000";
(0, globals_1.describe)('stove functionality', () => {
    const stove = kitchenToolsFactory.createTool(enums_1.ToolVariations.stove, "Stove 1");
    (0, globals_1.test)("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error", () => {
        (0, globals_1.expect)(() => stove.setTimer(-5)).toThrow();
        (0, globals_1.expect)(() => stove.setTimer(5.5)).toThrow();
        (0, globals_1.expect)((() => stove.setTimer(4000000000))).toThrow();
    });
    stove.setTimer(500);
    stove.addIngredients([
        {
            productID: '',
            ingredientID: "",
            name: `Crispy Chicken`,
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.meat,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.stove,
            finalIngredientName: `Fried Crispy Chicken`,
        },
        {
            productID: '',
            ingredientID: "",
            name: `Crispy Chicken`,
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.meat,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.stove,
            finalIngredientName: `Fried Crispy Chicken`,
        },
    ]);
    (0, globals_1.test)('processes the ingredients that are on the stove, returns a list of ingredients with a modified quantity, name and state', async () => {
        await stove.startTool("Fries and Crispy Chicken", mockColor).then((res) => {
            (0, globals_1.expect)(stove.getStatus()).toBe(enums_1.ToolStatus.idle);
            (0, globals_1.expect)(res).toEqual([
                {
                    productID: '',
                    ingredientID: "",
                    name: `Fried Crispy Chicken`,
                    quantity: 190,
                    ingredientNature: enums_1.IngredientVariations.meat,
                    state: enums_1.IngredientState.done,
                    preparationTime: 3000,
                    tool: enums_1.ToolVariations.stove,
                    finalIngredientName: "Fries and Crispy Chicken",
                },
                {
                    productID: '',
                    ingredientID: "",
                    name: `Fried Crispy Chicken`,
                    quantity: 190,
                    ingredientNature: enums_1.IngredientVariations.meat,
                    state: enums_1.IngredientState.done,
                    preparationTime: 3000,
                    tool: enums_1.ToolVariations.stove,
                    finalIngredientName: "Fries and Crispy Chicken",
                },
            ]);
        });
    });
    (0, globals_1.test)('maintaining the stove resets the number of uses and empties the ingredients list', async () => {
        //@ts-ignore
        stove['nrOfUse'] = 51;
        await stove.startTool("Fries and Crispy Chicken", mockColor);
        //@ts-ignore
        (0, globals_1.expect)(stove['nrOfUse']).toBe(1);
        //@ts-ignore
        (0, globals_1.expect)(stove['ingredients'].length).toBe(0);
    });
    (0, globals_1.test)("trying to add an ingredient to the tool, while it is working throws an error", () => {
        //@ts-ignore
        stove["status"] = enums_1.ToolStatus.working;
        (0, globals_1.expect)(() => stove.addIngredients([
            {
                productID: '',
                ingredientID: "",
                name: `Crispy Chicken`,
                quantity: 200,
                ingredientNature: enums_1.IngredientVariations.meat,
                state: enums_1.IngredientState.inProgress,
                preparationTime: 3000,
                tool: enums_1.ToolVariations.stove,
                finalIngredientName: `Fried Crispy Chicken`,
            }
        ])).toThrow();
    });
    (0, globals_1.test)('trying to start the stove while it is working throws an error', () => {
        //@ts-ignore
        stove['status'] = enums_1.ToolStatus.working;
        (0, globals_1.expect)(() => stove.startTool("Fries and Crispy Chicken", mockColor)).toThrow();
    });
});
