import { v4 as uuidv4 } from 'uuid';
import { ToolStatus, ToolType, ToolVariations } from '../enums/enums';
import { Mixer } from './Mixer';
import { Slicer } from './Slicer';
import { Stove } from './Stove';
import { Grill } from './Grill';
import { ITool } from '../interfaces/interfaces';
import { INVALID_TOOL_TYPE, TOOL_DOESNT_EXIST } from '../errorMessages/toolErrorMessages';
import { DEFAULT_KITCHEN_NR_INSTANCE, DEFAULT_KITCHEN_TOOLS } from '../config/defaultToolConfig';

export class KitchenTools {
    id: string = uuidv4();
    private numberOfInstance: Map<ToolVariations, number> =
        DEFAULT_KITCHEN_NR_INSTANCE;
    private tools: Map<ToolVariations, ITool[]> = DEFAULT_KITCHEN_TOOLS;

    constructor() {}

    /**
     * Method for getting the number of instances of each tool.
     * @returns a Map<ToolVariations,number> that represents how many tools of each type have been created.
     */
    getNumberOfInstances(): Map<ToolVariations, number> {
        return this.numberOfInstance;
    }

    /**
     * Method for getting the type of tool (blocking or non-blocking).
     * @param toolVariations - {@link ToolVariations} enum value that represents the variation of tool being checked.
     * @returns {@link ToolType} enum value that represents weather the tool is blocking or non-blocking.
     * @throws if you try to get the type of a tool that doesnt exist
     */
    getToolType(toolVariations: ToolVariations): ToolType {
        if (toolVariations === ToolVariations.slicer || toolVariations === ToolVariations.mixer) {
            return ToolType.nonBlocking;
        } else if(toolVariations === ToolVariations.grill || toolVariations === ToolVariations.stove) {
            return ToolType.blocking;
        } else {
            throw Error(TOOL_DOESNT_EXIST);
        }
    }

    /**
     * Method for getting an available tool of the type passed as a param.
     * @param type - {@link ToolVariations} enum value that represents the type of tool being searched for.
     * @returns an instance of the tool being searched for, or null if there are no tools of the type provided found.
     */
    getAvailableTool(type: ToolVariations): ITool | null {
        const foundTool = this.findAvailableTool(type);
        if (this.tools.has(type) && this.tools.get(type)!.length > 0 && foundTool) {
            return foundTool;
        } else {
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
    createTool(
        type: ToolVariations,
        toolName: string,
        maxNrOfUse?: number,
        timeForMaintain?: number,
        timer?: number
    ): ITool {
        switch (type) {
            case ToolVariations.slicer:
                this.updateNumberOfInstance(type);
                const slicer = new Slicer(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type)!.push(slicer);
                return slicer;
            case ToolVariations.mixer:
                this.updateNumberOfInstance(type);
                const mixer = new Mixer(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type)!.push(mixer);
                return mixer;
            case ToolVariations.grill:
                this.updateNumberOfInstance(type);
                const grill = new Grill(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type)!.push(grill);
                return grill;
            case ToolVariations.stove:
                this.updateNumberOfInstance(type);
                const stove = new Stove(toolName, maxNrOfUse, timeForMaintain, timer);
                this.tools.get(type)!.push(stove);
                return stove;
            default:
                throw Error(INVALID_TOOL_TYPE);
        }
    }

    /**
     * Method for updating the numberOfInstances when creating a new tool.
     * @param type - {@link ToolVariations} enum value that represents the type of tool we need to update the count of.
     */
    private updateNumberOfInstance(type: ToolVariations): void {
        const quantity = this.numberOfInstance.get(type)! + 1;
        if (this.numberOfInstance.has(type)) {
            this.numberOfInstance.set(type, quantity);
        } else {
            this.numberOfInstance.set(type, 1);
        }
    }

    /**
     * Method for finding an available tool.
     * @param type - {@link ToolVariations} enum value that represents the type of tool being searched for.
     * @returns an instance of an available tool of the type received as a param, or undefined if it is not found.
     */
    private findAvailableTool(type: ToolVariations): ITool | undefined {
        if(this.tools.has(type)){
            return this.tools
                .get(type)!
                .find((tool) => tool.getStatus() === ToolStatus.idle);
        } else {
            return undefined;
        }
    }
}
