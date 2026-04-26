"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Mixer = void 0;
const chalk_1 = __importDefault(require("chalk"));
const enums_1 = require("../enums/enums");
const toolErrorMessages_1 = require("../errorMessages/toolErrorMessages");
const toolsMessages_1 = require("../infoMessages/toolsMessages");
const BaseTools_1 = require("./BaseTools");
const FIRST_INDEX = 0;
const MIN_LENGTH = 0;
const MIN_TOTAL_QUANTITY = 0;
class Mixer extends BaseTools_1.BaseTools {
    constructor(toolName, maxNrOfUse, timeForMaintain, timer) {
        super(toolName, maxNrOfUse, timeForMaintain, timer);
    }
    /**
     * Method used to mix the ingredients that are in the mixer.
     * Mixes the unprocessed ingredients in the ingredients array.
     * If the tool needs maintaining, it will be maintained,the ingredients array will be emptied
     * then it will process the ingredients.
     * @param expectedFinalName - string that represents the name of the ingredient that will
     * include the processed ingredient form the mixer.
     * @returns a Promise<Ingredient[]> with only ONE ingredient with the quantity equal.
     * to the sum of all the ignredients that were in the mixer.
     * @throws if the tool is unvailable.
     */
    startTool(expectedFinalName, chefColor) {
        const result = this.startProcessingIngredients(chefColor)
            .then((res) => {
            console.log(chalk_1.default.hex(chefColor)(this.getToolName() + toolsMessages_1.TOOL_STOPPED), "\n");
            if (res[FIRST_INDEX]) {
                res[FIRST_INDEX].finalIngredientName = expectedFinalName;
            }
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
    /**
     * Method that starts processing the ingredients in the tool.
     * If the tool needs maintaining, it will be maintaned then it will start processing.
     * @returns a Promise<Ingredient[]> that represents the processed variation of the ingredients
     * that were in the tool prior to starting it.
     * @throws if the tool is unavailable.
     */
    startProcessingIngredients(chefColor) {
        if (this.status === enums_1.ToolStatus.idle) {
            if (this.checkIfNeedsMaintain() === false) {
                return this.useTool(chefColor);
            }
            else {
                const result = this.maintain()
                    .then(() => this.useTool(chefColor))
                    .catch((err) => { throw Error(toolErrorMessages_1.ERROR_MAINTAINING + this.getToolName(), err); });
                return new Promise((res) => res(result));
            }
        }
        else {
            throw Error(toolErrorMessages_1.UNAVAILABLE_TOOL);
        }
    }
    /**
     * Method for processing all the ingredients in the mixer.
     * @returns a Promise<Ingredient[]>
     * - resolves with only ONE ingredient with the quantity equal
     * to the sum of all the unprocessed ignredients that were in the mixer.
     * - rejects with an empty array if there was a problem.
     */
    useTool(chefColor) {
        this.nrOfUse++;
        this.status = enums_1.ToolStatus.working;
        console.log("\n" + chalk_1.default.hex(chefColor)(this.getToolName() + toolsMessages_1.TOOL_STARTED));
        return new Promise((res, rej) => {
            setTimeout(() => {
                const finalIngredient = this.createFinalIngredient();
                this.ingredients.forEach((ingr) => {
                    ingr.state = enums_1.IngredientState.done;
                });
                this.status = enums_1.ToolStatus.idle;
                res(finalIngredient);
            }, this.getTimer());
        });
    }
    /**
     * Method that creates the array with the processed ingredient from the
     * unprocessed ingredients that were in the mixer.
     * @returns an array with only ONE ingredient with the quantity equal
     * to the sum of all the unprocessed ignredients that were in the mixer.
     * @returns an empty array if there were no ingredients in the mixer.
     */
    createFinalIngredient() {
        const totalQuantity = this.ingredients.reduce((acc, ingredient) => acc + ingredient.quantity, MIN_TOTAL_QUANTITY);
        const ingredientsToBeProcessed = this.ingredients.filter((ingr) => ingr.state === enums_1.IngredientState.inProgress);
        let finalIngredient = [];
        if (ingredientsToBeProcessed.length > MIN_LENGTH) {
            finalIngredient = [
                {
                    productID: ingredientsToBeProcessed[FIRST_INDEX].productID,
                    ingredientID: ingredientsToBeProcessed[FIRST_INDEX].ingredientID,
                    name: ingredientsToBeProcessed[FIRST_INDEX].finalIngredientName,
                    quantity: totalQuantity,
                    ingredientNature: ingredientsToBeProcessed[FIRST_INDEX].ingredientNature,
                    preparationTime: ingredientsToBeProcessed[FIRST_INDEX].preparationTime,
                    tool: ingredientsToBeProcessed[FIRST_INDEX].tool,
                    state: enums_1.IngredientState.done,
                    finalIngredientName: ingredientsToBeProcessed[FIRST_INDEX].finalIngredientName,
                },
            ];
        }
        return finalIngredient;
    }
}
exports.Mixer = Mixer;
