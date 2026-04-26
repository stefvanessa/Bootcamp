"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KitchenTools = void 0;
const uuid_1 = require("uuid");
const enums_1 = require("../enums/enums");
const Mixer_1 = require("./Mixer");
const Slicer_1 = require("./Slicer");
const Stove_1 = require("./Stove");
const Grill_1 = require("./Grill");
const toolErrorMessages_1 = require("../errorMessages/toolErrorMessages");
const defaultToolConfig_1 = require("../config/defaultToolConfig");
class KitchenTools {
    id = (0, uuid_1.v4)();
    numberOfInstance = defaultToolConfig_1.DEFAULT_KITCHEN_NR_INSTANCE;
    tools = defaultToolConfig_1.DEFAULT_KITCHEN_TOOLS;
    constructor() { }
    /**
     * Method for getting the number of instances of each tool.
     * @returns a Map<ToolVariations,number> that represents how many tools of each type have been created.
     */
    getNumberOfInstances() {
        return this.numberOfInstance;
    }
    /**
     * Method for getting the type of tool (blocking or non-blocking).
     * @param toolVariations - {@link ToolVariations} enum value that represents the variation of tool being checked.
     * @returns {@link ToolType} enum value that represents weather the tool is blocking or non-blocking.
     * @throws if you try to get the type of a tool that doesnt exist
     */
    getToolType(toolVariations) {
        if (toolVariations === enums_1.ToolVariations.slicer || toolVariations === enums_1.ToolVariations.mixer) {
            return enums_1.ToolType.nonBlocking;
        }
        else if (toolVariations === enums_1.ToolVariations.grill || toolVariations === enums_1.ToolVariations.stove) {
            return enums_1.ToolType.blocking;
        }
        else {
            throw Error(toolErrorMessages_1.TOOL_DOESNT_EXIST);
        }
    }
    /**
     * Method for getting an available tool of the type passed as a param.
     * @param type - {@link ToolVariations} enum value that represents the type of tool being searched for.
     * @returns an instance of the tool being searched for, or null if there are no tools of the type provided found.
     */
    getAvailableTool(type) {
        const foundTool = this.findAvailableTool(type);
        if (this.tools.has(type) && this.tools.get(type).length > 0 && foundTool) {
            return foundTool;
        }
        else {
            return null;
            // throw new Error("There are no available tools in the kitchen of the specified type.");
        }
    }
    /**
     * Method that creates a new tool based on the type of tool passed as a param
     * ,also updates the number of instances of each tool and adds it to the tools variable.
     * @param type - {@link ToolVariations} enum variable that represents the type of tool that will be created.
     * @param timer - optional param, integer greater than 0 that represents the timer(in miliseconds) to be set by default
     * to the tool created.
     * @returns a new tool instance of the desired type.
     * @throws if the provided type is not valid.
     */
    createTool(type, toolName, maxNrOfUse, timeForMaintain, timer) {
        switch (type) {
            case enums_1.ToolVariations.slicer:
                this.updateNumberOfInstance(type);
                const slicer = new Slicer_1.Slicer(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type).push(slicer);
                return slicer;
            case enums_1.ToolVariations.mixer:
                this.updateNumberOfInstance(type);
                const mixer = new Mixer_1.Mixer(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type).push(mixer);
                return mixer;
            case enums_1.ToolVariations.grill:
                this.updateNumberOfInstance(type);
                const grill = new Grill_1.Grill(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type).push(grill);
                return grill;
            case enums_1.ToolVariations.stove:
                this.updateNumberOfInstance(type);
                const stove = new Stove_1.Stove(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type).push(stove);
                return stove;
            default:
                throw Error(toolErrorMessages_1.INVALID_TOOL_TYPE);
        }
    }
    /**
     * Method for updating the numberOfInstances when creating a new tool.
     * @param type - {@link ToolVariations} enum value that represents the type of tool we need to update the count of.
     */
    updateNumberOfInstance(type) {
        const quantity = this.numberOfInstance.get(type) + 1;
        if (this.numberOfInstance.has(type)) {
            this.numberOfInstance.set(type, quantity);
        }
        else {
            this.numberOfInstance.set(type, 1);
        }
    }
    /**
     * Method for finding an available tool.
     * @param type - {@link ToolVariations} enum value that represents the type of tool being searched for.
     * @returns an instance of an available tool of the type received as a param, or undefined if it is not found.
     */
    findAvailableTool(type) {
        if (this.tools.has(type)) {
            return this.tools
                .get(type)
                .find((tool) => tool.getStatus() === enums_1.ToolStatus.idle);
        }
        else {
            return undefined;
        }
    }
}
exports.KitchenTools = KitchenTools;
