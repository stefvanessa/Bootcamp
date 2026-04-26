import chalk from 'chalk';
import { IngredientState, ToolStatus } from '../enums/enums';
import { ERROR_MAINTAINING, UNAVAILABLE_TOOL } from '../errorMessages/toolErrorMessages';
import { TOOL_STOPPED, TOOL_STARTED } from '../infoMessages/toolsMessages';
import { IngredientType } from '../types/types';
import { BaseTools } from './BaseTools';

const FIRST_INDEX = 0;
const MIN_LENGTH = 0;
const MIN_TOTAL_QUANTITY = 0;

export class Mixer extends BaseTools {
    constructor(toolName: string, maxNrOfUse?: number, timeForMaintain?: number, timer?: number) {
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
    startTool(expectedFinalName: string, chefColor: string): Promise<IngredientType[]> {
        const result = this.startProcessingIngredients(chefColor)
            .then((res) => {
                console.log(chalk.hex(chefColor)(this.getToolName() + TOOL_STOPPED), "\n");
                if(res[FIRST_INDEX]) {
                    res[FIRST_INDEX].finalIngredientName = expectedFinalName;
                }
                return res;
            })
            .catch((err) => {
                console.log(this.getToolName() + UNAVAILABLE_TOOL);
                return [];
            });
        return new Promise<IngredientType[]>((res) => {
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
    startProcessingIngredients(chefColor: string): Promise<IngredientType[]> {
        if (this.status === ToolStatus.idle) {
            if (this.checkIfNeedsMaintain() === false) {
                return this.useTool(chefColor);
            } else {
                const result = this.maintain()
                    .then(() => this.useTool(chefColor))
                    .catch((err)=>{throw Error(ERROR_MAINTAINING + this.getToolName(), err)})
                return new Promise<IngredientType[]>((res) => res(result));
            }
        } else {
            throw Error(UNAVAILABLE_TOOL);
        }
    }

    /**
     * Method for processing all the ingredients in the mixer.
     * @returns a Promise<Ingredient[]> 
     * - resolves with only ONE ingredient with the quantity equal
     * to the sum of all the unprocessed ignredients that were in the mixer.
     * - rejects with an empty array if there was a problem.
     */
    protected useTool(chefColor: string): Promise<IngredientType[]> {
        this.nrOfUse++;
        this.status = ToolStatus.working;
        console.log("\n" + chalk.hex(chefColor)(this.getToolName() + TOOL_STARTED));
        return new Promise<IngredientType[]>((res, rej) => {
            setTimeout(() => {
                const finalIngredient: IngredientType[] = this.createFinalIngredient(); 
                this.ingredients.forEach((ingr) => {
                    ingr.state = IngredientState.done;
                });
                this.status = ToolStatus.idle;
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
    protected createFinalIngredient(): IngredientType[] {
        const totalQuantity: number = this.ingredients.reduce((acc, ingredient) => 
                acc + ingredient.quantity, MIN_TOTAL_QUANTITY);
        const ingredientsToBeProcessed: IngredientType[] = this.ingredients.filter((ingr) => 
                ingr.state === IngredientState.inProgress);
        let finalIngredient: IngredientType[] = [];
            if (ingredientsToBeProcessed.length > MIN_LENGTH) {
                finalIngredient = [
                    {
                            productID: ingredientsToBeProcessed[FIRST_INDEX].productID,
                            ingredientID:ingredientsToBeProcessed[FIRST_INDEX].ingredientID,
                            name: ingredientsToBeProcessed[FIRST_INDEX].finalIngredientName,
                            quantity: totalQuantity,
                            ingredientNature: ingredientsToBeProcessed[FIRST_INDEX].ingredientNature,
                            preparationTime:ingredientsToBeProcessed[FIRST_INDEX].preparationTime,
                            tool:ingredientsToBeProcessed[FIRST_INDEX].tool,
                            state: IngredientState.done,
                            finalIngredientName: ingredientsToBeProcessed[FIRST_INDEX].finalIngredientName,
                    },
                ];
            }
        return finalIngredient;
    }
}
