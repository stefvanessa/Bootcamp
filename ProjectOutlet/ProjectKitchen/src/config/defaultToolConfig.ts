import { ActionType, ToolStatus, ToolVariations } from '../enums/enums';
import { ITool } from '../interfaces/interfaces';
import { IngredientType } from '../types/types';
import { extractArguments } from "../helper/configHelper"

const argv = extractArguments()

export const DEFAULT_TOOL_STATUS: ToolStatus = ToolStatus.idle;
export const DEFAULT_MAX_NR_OF_USE: number = 5;
export const DEFAULT_TOOL_TIME_MANTAIN: number = 1000; // the time in miliseconds it takes for the tool to be maintained
export const TOOL_TIME_MANTAIN: number = argv.timeForMantain ? argv.timeForMantain : DEFAULT_TOOL_TIME_MANTAIN// the time in miliseconds it takes for the tool to be maintained
export const DEFAULT_TOOL_INGREDIENTS: IngredientType[] = [];
export const GLOBAL_MAX_TOOL_NR_OF_USE: number = 1000;
export const GLOBAL_MAX_TIME_FOR_MAINTAIN: number = 300000;
/** 3600000 */
export const MAX_TIMER: number = 3600000;
export const DEFAULT_AUTOMATIC_TIMER: number = 0;
export const DEFAULT_AUTOMATIC_ACTION: ActionType = ActionType.idle;
export const DEFAULT_KITCHEN_NR_INSTANCE: Map<ToolVariations, number> =
    new Map();
export const DEFAULT_KITCHEN_TOOLS: Map<ToolVariations, ITool[]> = new Map([
    [ToolVariations.slicer, []],
    [ToolVariations.mixer, []],
    [ToolVariations.grill, []],
    [ToolVariations.stove, []],
]);
export const nrOfSlicers = 3;
export const nrOfMixers = 3;
export const nrOfGrills = 3;
export const nrOfStoves = 3;
