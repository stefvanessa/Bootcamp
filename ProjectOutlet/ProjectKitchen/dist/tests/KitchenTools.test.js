"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const globals_1 = require("@jest/globals");
const kitchenToolsFactory = new bzl_1.KitchenTools();
(0, globals_1.describe)('kitchen tools functionality', () => {
    (0, globals_1.test)('trying to get a tool of a specific type, when there are no tools available of that type, returns null', () => {
        (0, globals_1.expect)(kitchenToolsFactory.getAvailableTool(enums_1.ToolVariations.slicer)).toBe(null);
    });
    (0, globals_1.test)('trying to get a tool that doesnt exist throws an error', () => {
        (0, globals_1.expect)(kitchenToolsFactory.getAvailableTool(enums_1.ToolVariations.none)).toBe(null);
    });
    (0, globals_1.test)("trying to pass invalid parameters when creating a tool will make a tool using the default values", () => {
        const invalidSlicer = kitchenToolsFactory.createTool(enums_1.ToolVariations.slicer, "Invalid Slicer", -5, -5, -5);
        // @ts-ignore
        (0, globals_1.expect)(invalidSlicer["nrOfUse"]).toBe(0);
        // @ts-ignore
        (0, globals_1.expect)(invalidSlicer["timeForMaintain"]).toBe(1000);
        // @ts-ignore
        (0, globals_1.expect)(invalidSlicer["timer"]).toBe(0);
        // @ts-ignore
        (0, globals_1.expect)(invalidSlicer['maxNrOfUse']).toBe(5);
    });
    (0, globals_1.test)("keeps track of the created tools", () => {
        (0, globals_1.expect)(kitchenToolsFactory.getNumberOfInstances().get(enums_1.ToolVariations.slicer)).toBe(1);
    });
    (0, globals_1.test)("throws an error if you try to get the type of a tool that doesnt exist", () => {
        (0, globals_1.expect)(() => kitchenToolsFactory.getToolType(enums_1.ToolVariations.none)).toThrow();
    });
    (0, globals_1.test)("creating a tool and passing allowed parameters for the maximum number of uses, time for maintain and timer creates a tool with the correct values", () => {
        (0, globals_1.expect)(kitchenToolsFactory.createTool(enums_1.ToolVariations.slicer, "", 50, 2500, 500)).toEqual(new bzl_1.Slicer("", 50, 2500, 500));
    });
});
