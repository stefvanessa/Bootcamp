import chalk from 'chalk';
import { UNAVAILABLE_TOOL } from '../errorMessages/toolErrorMessages';
import { TOOL_STARTED, TOOL_STOPPED } from '../infoMessages/toolsMessages';
import { IngredientType } from '../types/types';
import { BaseTools } from './BaseTools';

const INGREDIENT_LOSS = 25 / 100; // what % of the ingredient is lost while it is processed.
export class Grill extends BaseTools {
    constructor(toolName: string, maxNrOfUse?: number, timeForMaintain?: number, timer?: number) {
        super(toolName, maxNrOfUse, timeForMaintain, timer);
    }

    /**
     * Method for adding new ingredients to the Tool.
     * @param ingredients - {@link Ingredient} object array representing a list of ingredients to be added to the Tool.
     * @returns true after the ingredients have been sucessfully added to the Tool.
     * @throws if the manual tool is currently working.
     */
    addIngredients(ingredients: IngredientType[]): boolean {
        if(this.manualToolAddIngredient(ingredients) === true){
            return true;
        } else {
            throw Error(this.getToolName() + UNAVAILABLE_TOOL);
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
    startTool(expectedFinalName: string, chefColor: string): Promise<IngredientType[]> {
        const result = this.startProcessingIngredients(chefColor, INGREDIENT_LOSS, this.getToolName() + chalk.hex(chefColor)(TOOL_STARTED))
            .then((res) => {
                console.log(chalk.hex(chefColor)(this.getToolName() + TOOL_STOPPED), "\n");
                res.forEach((ingr) => { 
                    ingr.finalIngredientName = expectedFinalName
                })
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
}
