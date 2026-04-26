"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.nrOfStoves = exports.nrOfGrills = exports.nrOfMixers = exports.nrOfSlicers = exports.DEFAULT_KITCHEN_TOOLS = exports.DEFAULT_KITCHEN_NR_INSTANCE = exports.DEFAULT_AUTOMATIC_ACTION = exports.DEFAULT_AUTOMATIC_TIMER = exports.MAX_TIMER = exports.GLOBAL_MAX_TIME_FOR_MAINTAIN = exports.GLOBAL_MAX_TOOL_NR_OF_USE = exports.DEFAULT_TOOL_INGREDIENTS = exports.TOOL_TIME_MANTAIN = exports.DEFAULT_TOOL_TIME_MANTAIN = exports.DEFAULT_MAX_NR_OF_USE = exports.DEFAULT_TOOL_STATUS = void 0;
const enums_1 = require("../enums/enums");
const configHelper_1 = require("../helper/configHelper");
const argv = (0, configHelper_1.extractArguments)();
exports.DEFAULT_TOOL_STATUS = enums_1.ToolStatus.idle;
exports.DEFAULT_MAX_NR_OF_USE = 5;
exports.DEFAULT_TOOL_TIME_MANTAIN = 1000; // the time in miliseconds it takes for the tool to be maintained
exports.TOOL_TIME_MANTAIN = argv.timeForMantain ? argv.timeForMantain : exports.DEFAULT_TOOL_TIME_MANTAIN; // the time in miliseconds it takes for the tool to be maintained
exports.DEFAULT_TOOL_INGREDIENTS = [];
exports.GLOBAL_MAX_TOOL_NR_OF_USE = 1000;
exports.GLOBAL_MAX_TIME_FOR_MAINTAIN = 300000;
/** 3600000 */
exports.MAX_TIMER = 3600000;
exports.DEFAULT_AUTOMATIC_TIMER = 0;
exports.DEFAULT_AUTOMATIC_ACTION = enums_1.ActionType.idle;
exports.DEFAULT_KITCHEN_NR_INSTANCE = new Map();
exports.DEFAULT_KITCHEN_TOOLS = new Map([
    [enums_1.ToolVariations.slicer, []],
    [enums_1.ToolVariations.mixer, []],
    [enums_1.ToolVariations.grill, []],
    [enums_1.ToolVariations.stove, []],
]);
exports.nrOfSlicers = 3;
exports.nrOfMixers = 3;
exports.nrOfGrills = 3;
exports.nrOfStoves = 3;
