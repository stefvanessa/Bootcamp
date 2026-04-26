"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseTools = void 0;
const chalk_1 = __importDefault(require("chalk"));
const defaultToolConfig_1 = require("../config/defaultToolConfig");
const enums_1 = require("../enums/enums");
const toolErrorMessages_1 = require("../errorMessages/toolErrorMessages");
const BaseToolHelpers_1 = require("../helper/BaseToolHelpers");
const Automatic_1 = require("./Automatic");
const monitor_1 = require("../../monitor/monitor");
const DEFAULT_TOOL_NR_USE = 0;
const DEFAULT_TOOL_NR_OF_MAINTAIN = 0;
class BaseTools extends Automatic_1.Automatic {
    status = defaultToolConfig_1.DEFAULT_TOOL_STATUS;
    nrOfUse = DEFAULT_TOOL_NR_USE;
    ingredients = defaultToolConfig_1.DEFAULT_TOOL_INGREDIENTS;
    maxNrOfUse;
    timeForMaintain; // The time, in miliseconds, it takes for the tool to be maintained.
    toolName;
    static globalNrOfUse = DEFAULT_TOOL_NR_USE;
    static globalNrOfMaintain = DEFAULT_TOOL_NR_OF_MAINTAIN;
    constructor(toolName, maxNrOfUse, timeForMaintain, timer) {
        super(timer);
        this.toolName = toolName;
        if (maxNrOfUse && (0, BaseToolHelpers_1.validMaxNrOfUse)(maxNrOfUse)) {
            this.maxNrOfUse = maxNrOfUse;
        }
        else {
            this.maxNrOfUse = defaultToolConfig_1.DEFAULT_MAX_NR_OF_USE;
        }
        if (timeForMaintain && (0, BaseToolHelpers_1.validTimeForMaintain)(timeForMaintain)) {
            this.timeForMaintain = timeForMaintain;
        }
        else {
            this.timeForMaintain = defaultToolConfig_1.TOOL_TIME_MANTAIN;
        }
        monitor_1.monitoringMethods.set("Tools", BaseTools.getStats);
    }
    /**
     * @returns value of {@link ToolStatus} enum that represents the current status of the slicer.
     */
    getStatus() {
        return this.status;
    }
    /**
     * @returns a string representing the name of the tool.
     */
    getToolName() {
        return this.toolName;
    }
    /**
     * @returns an object of type {@link ToolMonitorStats} with information about the tool, used for monitoring.
     */
    static getStats() {
        return {
            toolNrOfUse: BaseTools.globalNrOfUse,
            toolNrOfMaintain: BaseTools.globalNrOfMaintain
        };
    }
    /**
     * Method for adding new ingredients to the Tool.
     * @param ingredients - {@link IngredientType} object array representing a list of ingredients to be added to the Tool.
     * @returns true after the ingredients have been sucessfully added to the Tool.
     */
    addIngredients(ingredients) {
        this.ingredients = this.ingredients.concat(ingredients);
        return true;
    }
    /**
     * Method that starts processing the ingredients in the tool.
     * If the tool needs maintaining, it will be maintaned then it will start processing.
     * @param ingredientLoss - integer greater between 0 and 1 that represents how much
     * of the ingredients will be lost during processing.
     * @returns a Promise<IngredientType[]> that represents the processed variation of the ingredients
     * that were in the tool prior to starting it.
     * @throws if the tool is unavailable.
     */
    async startProcessingIngredients(chefColor, ingredientLoss, toolName) {
        // OLD CODE
        if (this.status === enums_1.ToolStatus.idle) {
            if (this.checkIfNeedsMaintain() === false) {
                return this.useTool(chefColor, ingredientLoss, toolName);
            }
            else {
                const result = this.maintain()
                    .then(() => this.useTool(chefColor, ingredientLoss, toolName))
                    .catch((err) => { throw Error(toolErrorMessages_1.ERROR_MAINTAINING + this.getToolName(), err); });
                return new Promise((res) => res(result));
            }
        }
        else {
            throw new Error(this.getToolName() + toolErrorMessages_1.UNAVAILABLE_TOOL);
        }
        // if(this.status === ToolStatus.idle){
        //     const result = await this.useTool(chefColor, ingredientLoss, toolName)
        //     if(this.checkIfNeedsMaintain() === true) {
        //         this.status = ToolStatus.working;
        //         setTimeout(() => {
        //             this.maintain();
        //         }, 0);
        //     }
        //     return result;
        // } else {
        //     throw new Error(this.getToolName() + UNAVAILABLE_TOOL);
        // }
    }
    /**
     * Method for processing the unprocessed ingredients in the ingredients array.
     * @param INGREDIENT_LOSS - number between 0 and 1 that represents the percetange of lost ingredient quantity.
     * @returns a Promise<IngredientType[]> with the processed ingredients.
     */
    useTool(chefColor, INGREDIENT_LOSS, toolName) {
        this.status = enums_1.ToolStatus.working;
        this.nrOfUse++;
        BaseTools.globalNrOfUse++;
        console.log("\n" + chalk_1.default.hex(chefColor)(toolName));
        return new Promise((res) => {
            setTimeout(() => {
                const processedIngredients = this.createFinalIngredient(INGREDIENT_LOSS);
                this.ingredients.forEach((ingr) => {
                    ingr.state = enums_1.IngredientState.done;
                });
                this.status = enums_1.ToolStatus.idle;
                res(processedIngredients);
            }, this.getTimer());
        });
    }
    /**
     * Method used to maintain the Tool after the maximum number of uses has been reached.
     * @returns a Promise<boolean> that resolves with true after a specific amount of time has passed.
     */
    maintain() {
        this.status = enums_1.ToolStatus.working;
        console.log("\n" + this.getToolName() + " is being maintained...");
        return new Promise((res) => {
            setTimeout(() => {
                this.status = enums_1.ToolStatus.idle;
                this.nrOfUse = DEFAULT_TOOL_NR_USE;
                this.ingredients = this.ingredients.filter((ingr) => ingr.state === enums_1.IngredientState.inProgress);
                BaseTools.globalNrOfMaintain++;
                console.log(this.getToolName() + " is ready to be used.", "\n");
                res(true);
            }, this.timeForMaintain);
        });
    }
    /**
     * Method for checking if the Tool needs to be maintained.
     * @returns true if the tool needs to be maintained, returns false otherwise.
     */
    checkIfNeedsMaintain() {
        if (this.nrOfUse >= this.maxNrOfUse) {
            return true;
        }
        else {
            return false;
        }
    }
    /**
     * Method for adding new ingredients to a manual tool.
     * @param ingredients - {@link IngredientType} object array representing a list of ingredients to be added to the manual tool.
     * @returns true after the ingredients have been sucessfully added to the manual tool.
     */
    manualToolAddIngredient(ingredients) {
        if (this.status === enums_1.ToolStatus.idle) {
            this.ingredients = this.ingredients.concat(ingredients);
            return true;
        }
        else {
            return false;
        }
    }
    createFinalIngredient(INGREDIENT_LOSS) {
        const ingredientsToBeProcessed = this.ingredients.filter((ingr) => ingr.state === enums_1.IngredientState.inProgress);
        const processedIngredients = ingredientsToBeProcessed.map((ingr) => {
            const finalQuantity = ingr.quantity - INGREDIENT_LOSS * ingr.quantity;
            return {
                productID: ingr.productID,
                ingredientID: ingr.ingredientID,
                name: ingr.finalIngredientName,
                quantity: finalQuantity,
                ingredientNature: ingr.ingredientNature,
                finalIngredientName: ingr.finalIngredientName,
                preparationTime: ingr.preparationTime,
                tool: ingr.tool,
                state: enums_1.IngredientState.done,
            };
        });
        return processedIngredients;
    }
}
exports.BaseTools = BaseTools;
