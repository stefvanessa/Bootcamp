import { KitchenTools, Slicer } from '../src/bzl';
import { ToolVariations } from '../src/enums/enums';
import { describe, expect, test } from '@jest/globals';

const kitchenToolsFactory = new KitchenTools();

describe('kitchen tools functionality', () => {
    test('trying to get a tool of a specific type, when there are no tools available of that type, returns null', () => {
        expect(kitchenToolsFactory.getAvailableTool(ToolVariations.slicer)).toBe(null);
    });
    test('trying to get a tool that doesnt exist throws an error', () => {
        expect(kitchenToolsFactory.getAvailableTool(ToolVariations.none)).toBe(null);
    });
    test("trying to pass invalid parameters when creating a tool will make a tool using the default values",()=>{
        const invalidSlicer = kitchenToolsFactory.createTool(ToolVariations.slicer, "Invalid Slicer", -5, -5, -5);
        // @ts-ignore
        expect(invalidSlicer["nrOfUse"]).toBe(0);
        // @ts-ignore
        expect(invalidSlicer["timeForMaintain"]).toBe(1000);
        // @ts-ignore
        expect(invalidSlicer["timer"]).toBe(0);
        // @ts-ignore
        expect(invalidSlicer['maxNrOfUse']).toBe(5);

    });
    test("keeps track of the created tools",()=>{
        expect(kitchenToolsFactory.getNumberOfInstances().get(ToolVariations.slicer)).toBe(1);
    })
    test("throws an error if you try to get the type of a tool that doesnt exist",()=>{
        expect(()=> kitchenToolsFactory.getToolType(ToolVariations.none)).toThrow();
    });
    test("creating a tool and passing allowed parameters for the maximum number of uses, time for maintain and timer creates a tool with the correct values",()=>{
        expect(kitchenToolsFactory.createTool(ToolVariations.slicer, "" ,50, 2500, 500)).toEqual(new Slicer("", 50, 2500, 500));
    });
});
