"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Grill = void 0;
const chalk_1 = __importDefault(require("chalk"));
const toolErrorMessages_1 = require("../errorMessages/toolErrorMessages");
const toolsMessages_1 = require("../infoMessages/toolsMessages");
const BaseTools_1 = require("./BaseTools");
const INGREDIENT_LOSS = 25 / 100; // what % of the ingredient is lost while it is processed.
class Grill extends BaseTools_1.BaseTools {
    constructor(toolName, maxNrOfUse, timeForMaintain, timer) {
        super(toolName, maxNrOfUse, timeForMaintain, timer);
    }
    /**
     * Method for adding new ingredients to the Tool.
     * @param ingredients - {@link Ingredient} object array representing a list of ingredients to be added to the Tool.
     * @returns true after the ingredients have been sucessfully added to the Tool.
     * @throws if the manual tool is currently working.
     */
    addIngredients(ingredients) {
        if (this.manualToolAddIngredient(ingredients) === true) {
            return true;
        }
        else {
            throw Error(this.getToolName() + toolErrorMessages_1.UNAVAILABLE_TOOL);
        }
    }
    /**
     * Method for grilling the the ingredients that are in the tool.
     * Grills the unprocessed ingredients in the ingredients array.
     * If the tool needs maintaining, it will be maintained,the ingredients array will be emptied
     * then it will process the ingredients.
     * @param expectedFinalName - string that represents the name of the ingredient that will
     * include the processed ingredients form the grill.
     * @returns a Promise<IngredientType[]> that resolves with the processed variation of
     * the ingredients that are on the grill.
     * @throws if the tool is unavailable.
     */
    startTool(expectedFinalName, chefColor) {
        const result = this.startProcessingIngredients(chefColor, INGREDIENT_LOSS, this.getToolName() + chalk_1.default.hex(chefColor)(toolsMessages_1.TOOL_STARTED))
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
exports.Grill = Grill;
