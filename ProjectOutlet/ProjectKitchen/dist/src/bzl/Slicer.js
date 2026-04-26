"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Slicer = void 0;
const chalk_1 = __importDefault(require("chalk"));
const toolErrorMessages_1 = require("../errorMessages/toolErrorMessages");
const toolsMessages_1 = require("../infoMessages/toolsMessages");
const BaseTools_1 = require("./BaseTools");
const INGREDIENT_LOSS = 2 / 10; // what % of the ingredient is lost while it is processed.
class Slicer extends BaseTools_1.BaseTools {
    constructor(toolName, maxNrOfUse, timeForMaintain, timer) {
        super(toolName, maxNrOfUse, timeForMaintain, timer);
    }
    /**
     * Method for slicing the the ingredients that are in the tool.
     * Slices the unprocessed ingredients in the ingredients array.
     * If the tool needs maintaining, it will be maintained, the ingredients array will be emptied
     * then it will process the ingredients.
     * @param expectedFinalName - string that represents the name of the ingredient that will
     * include the processed ingredients form the slicer.
     * @returns a Promise<Ingredient[]> that resolves with the processed variation of
     * the ingredients that are in the slicer.
     * @throws if the tool is unavailable.
     */
    startTool(expectedFinalName, chefColor) {
        const result = this.startProcessingIngredients(chefColor, INGREDIENT_LOSS, this.getToolName() + toolsMessages_1.TOOL_STARTED)
            .then((res) => {
            console.log(chalk_1.default.hex(chefColor)(this.getToolName() + toolsMessages_1.TOOL_STOPPED), "\n");
            res.forEach((ingr) => {
                ingr.finalIngredientName = expectedFinalName;
            });
            return res;
        })
            .catch((err) => {
            console.log(this.getToolName() + toolErrorMessages_1.UNAVAILABLE_TOOL);
            return [];
        });
        return new Promise((res) => {
            res(result);
        });
    }
}
exports.Slicer = Slicer;
