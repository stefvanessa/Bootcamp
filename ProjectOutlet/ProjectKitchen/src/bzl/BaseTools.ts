import chalk from 'chalk';
import { DEFAULT_TOOL_STATUS, DEFAULT_TOOL_INGREDIENTS, DEFAULT_MAX_NR_OF_USE, TOOL_TIME_MANTAIN } from '../config/defaultToolConfig';
import { IngredientState, ToolStatus } from '../enums/enums';
import { ERROR_MAINTAINING, UNAVAILABLE_TOOL } from '../errorMessages/toolErrorMessages';
import { validMaxNrOfUse, validTimeForMaintain } from '../helper/BaseToolHelpers';
import { ITool, ToolMonitorStats } from '../interfaces/interfaces';
import { IngredientType } from '../types/types';
import { Automatic } from './Automatic';
import { monitoringMethods } from '../../monitor/monitor';

const DEFAULT_TOOL_NR_USE: number = 0;
const DEFAULT_TOOL_NR_OF_MAINTAIN: number = 0;

export abstract class BaseTools extends Automatic implements ITool {
    protected status: ToolStatus = DEFAULT_TOOL_STATUS;
    protected nrOfUse: number = DEFAULT_TOOL_NR_USE;
    protected ingredients: IngredientType[] = DEFAULT_TOOL_INGREDIENTS;
    private maxNrOfUse: number;
    private timeForMaintain: number; // The time, in miliseconds, it takes for the tool to be maintained.
    private toolName: string;
    static globalNrOfUse: number = DEFAULT_TOOL_NR_USE;
    static globalNrOfMaintain: number = DEFAULT_TOOL_NR_OF_MAINTAIN;

    constructor(toolName: string, maxNrOfUse?: number, timeForMaintain?: number, timer?: number) {
        super(timer);
        this.toolName = toolName;
        if (maxNrOfUse && validMaxNrOfUse(maxNrOfUse)) {
            this.maxNrOfUse = maxNrOfUse;
        } else {
            this.maxNrOfUse = DEFAULT_MAX_NR_OF_USE;
        }
        if (timeForMaintain && validTimeForMaintain(timeForMaintain)) {
            this.timeForMaintain = timeForMaintain;
        } else {
            this.timeForMaintain = TOOL_TIME_MANTAIN;
        }
        monitoringMethods.set("Tools", BaseTools.getStats);
    }

    /**
     * Method that starts processing the unprocessed ingredients that were
     * allready added to the tool using the addIngredient method.
     * @param expectedFinalName - string representing the product that will include the processed ingredients.
     * @return a Promise<IngredientType[]> that represents an array of {@link IngredientType} objects,
     * with the processed status and the name = finalName, and the finalName changed to the value of
     * expectedFinalName param.
     */
    abstract startTool(expectedFinalName: string, chefColor: string): Promise<IngredientType[]>;

    /**
     * @returns value of {@link ToolStatus} enum that represents the current status of the slicer.
     */
    getStatus(): ToolStatus {
        return this.status;
    }

    /**
     * @returns a string representing the name of the tool. 
     */
    getToolName(): string {
        return this.toolName;
    }

    /**
     * @returns an object of type {@link ToolMonitorStats} with information about the tool, used for monitoring.
     */
    static getStats(): ToolMonitorStats {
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
    addIngredients(ingredients: IngredientType[]): boolean {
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
    protected async startProcessingIngredients(chefColor:string, ingredientLoss: number, toolName:string): Promise<IngredientType[]> {
        // OLD CODE
        if (this.status === ToolStatus.idle) {
            if (this.checkIfNeedsMaintain() === false) {
                return this.useTool(chefColor, ingredientLoss, toolName);
            } else {
                const result = this.maintain()
                    .then(() => this.useTool(chefColor, ingredientLoss, toolName))
                    .catch((err)=> {throw Error(ERROR_MAINTAINING + this.getToolName(), err)})
                return new Promise<IngredientType[]>((res) => res(result));
            }
        } else {
            throw new Error(this.getToolName() + UNAVAILABLE_TOOL);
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
    protected useTool(chefColor:string, INGREDIENT_LOSS: number, toolName:string): Promise<IngredientType[]> {
        this.status = ToolStatus.working;
        this.nrOfUse++;
        BaseTools.globalNrOfUse++;
        console.log("\n" + chalk.hex(chefColor)(toolName));
        return new Promise<IngredientType[]>((res) => {
            setTimeout(() => {
                const processedIngredients = this.createFinalIngredient(INGREDIENT_LOSS);
                this.ingredients.forEach((ingr) => {
                    ingr.state = IngredientState.done;
                });
                this.status = ToolStatus.idle;
                res(processedIngredients);
            }, this.getTimer());
        });
    }

    /**
     * Method used to maintain the Tool after the maximum number of uses has been reached.
     * @returns a Promise<boolean> that resolves with true after a specific amount of time has passed.
     */
    protected maintain(): Promise<boolean> {
        this.status = ToolStatus.working;
        console.log("\n" + this.getToolName() + " is being maintained...")
        return new Promise<boolean>((res) => {
            setTimeout(() => {
                this.status = ToolStatus.idle;
                this.nrOfUse = DEFAULT_TOOL_NR_USE;
                this.ingredients = this.ingredients.filter((ingr)=>ingr.state === IngredientState.inProgress);
                BaseTools.globalNrOfMaintain++;
                console.log(this.getToolName() + " is ready to be used.", "\n")
                res(true); 
            }, this.timeForMaintain);
        });
    }

    /**
     * Method for checking if the Tool needs to be maintained.
     * @returns true if the tool needs to be maintained, returns false otherwise.
     */
    protected checkIfNeedsMaintain(): boolean {
        if (this.nrOfUse >= this.maxNrOfUse) {
            return true;
        } else {
            return false;
        }
    }

    /**
     * Method for adding new ingredients to a manual tool.
     * @param ingredients - {@link IngredientType} object array representing a list of ingredients to be added to the manual tool.
     * @returns true after the ingredients have been sucessfully added to the manual tool.
     */
    protected manualToolAddIngredient(ingredients: IngredientType[]): boolean {
        if (this.status === ToolStatus.idle) {
            this.ingredients = this.ingredients.concat(ingredients);
            return true;
        } else {
            return false;
        }
    }

    protected createFinalIngredient(INGREDIENT_LOSS: number):IngredientType[] {
        const ingredientsToBeProcessed: IngredientType[] = this.ingredients.filter((ingr) => 
                ingr.state === IngredientState.inProgress);
        const processedIngredients: IngredientType[] = ingredientsToBeProcessed.map((ingr) => {
            const finalQuantity = ingr.quantity - INGREDIENT_LOSS * ingr.quantity;
            return {
                productID: ingr.productID,
                ingredientID:ingr.ingredientID,
                name: ingr.finalIngredientName,
                quantity: finalQuantity,
                ingredientNature: ingr.ingredientNature,
                finalIngredientName: ingr.finalIngredientName,
                preparationTime:ingr.preparationTime,
                tool:ingr.tool,
                state: IngredientState.done,
                }
            });
        return processedIngredients;
    }
}
