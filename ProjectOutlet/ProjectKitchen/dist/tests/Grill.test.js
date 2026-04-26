"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
/**
 * Creating a new instance of KitchenTools to be used as a factory.
 */
const kitchenToolsFactory = new bzl_1.KitchenTools();
const mockColor = "#000000";
(0, globals_1.describe)('grill functionality', () => {
    const grill = kitchenToolsFactory.createTool(enums_1.ToolVariations.grill, "Grill 1");
    (0, globals_1.test)("setting the timer to negative number, decimal number or to a number greater than MAX_TIMER(see config) throws an error", () => {
        (0, globals_1.expect)(() => grill.setTimer(-5)).toThrow();
        (0, globals_1.expect)(() => grill.setTimer(5.5)).toThrow();
        (0, globals_1.expect)((() => grill.setTimer(4000000000))).toThrow();
    });
    grill.setTimer(500);
    grill.addIngredients([
        {
            productID: "",
            ingredientID: "",
            name: `Chicken Breast`,
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.meat,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.grill,
            finalIngredientName: `Grilled Chicken Breast`,
        },
        {
            productID: "",
            ingredientID: "",
            name: `Chicken Breast`,
            quantity: 200,
            ingredientNature: enums_1.IngredientVariations.meat,
            state: enums_1.IngredientState.inProgress,
            preparationTime: 3000,
            tool: enums_1.ToolVariations.grill,
            finalIngredientName: `Grilled Chicken Breast`,
        },
    ]);
    (0, globals_1.test)('processes the ingredients that are on the grill, returns a list of ingredients with a modified quantity, name and state', async () => {
        await grill.startTool("Mashed Potatos and Chicken Breast", mockColor).then((res) => {
            (0, globals_1.expect)(grill.getStatus()).toBe(enums_1.ToolStatus.idle);
            (0, globals_1.expect)(res).toEqual([
                {
                    productID: "",
                    ingredientID: "",
                    name: `Grilled Chicken Breast`,
                    quantity: 150,
                    ingredientNature: enums_1.IngredientVariations.meat,
                    state: enums_1.IngredientState.done,
                    preparationTime: 3000,
                    tool: enums_1.ToolVariations.grill,
                    finalIngredientName: `Mashed Potatos and Chicken Breast`,
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: `Grilled Chicken Breast`,
                    quantity: 150,
                    ingredientNature: enums_1.IngredientVariations.meat,
                    state: enums_1.IngredientState.done,
                    preparationTime: 3000,
                    tool: enums_1.ToolVariations.grill,
                    finalIngredientName: `Mashed Potatos and Chicken Breast`,
                },
            ]);
        });
    });
    (0, globals_1.test)('maintaining the grill resets the number of uses and empties the ingredients list', async () => {
        //@ts-ignore
        grill['nrOfUse'] = 51;
        await grill.startTool("Mashed Potatos and Chicken Breast", mockColor);
        //@ts-ignore
        (0, globals_1.expect)(grill['nrOfUse']).toBe(1);
        //@ts-ignore
        (0, globals_1.expect)(grill['ingredients'].length).toBe(0);
    });
    (0, globals_1.test)('trying to start the grill while it is working throws an error', () => {
        //@ts-ignore
        grill['status'] = enums_1.ToolStatus.working;
        (0, globals_1.expect)(() => grill.startTool("Mashed Potatos and Chicken Breast", mockColor)).toThrow();
    });
    (0, globals_1.test)("trying to add an ingredient to the tool, while it is working throws an error", () => {
        //@ts-ignore
        grill["status"] = enums_1.ToolStatus.working;
        (0, globals_1.expect)(() => grill.addIngredients([
            {
                productID: "",
                ingredientID: "",
                name: `Chicken Breast`,
                quantity: 200,
                ingredientNature: enums_1.IngredientVariations.meat,
                state: enums_1.IngredientState.takenFromTheStorage,
                preparationTime: 3000,
                tool: enums_1.ToolVariations.grill,
                finalIngredientName: `Grilled Chicken Breast`,
            }
        ])).toThrow();
    });
});
