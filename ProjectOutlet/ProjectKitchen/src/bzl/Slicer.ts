import chalk from 'chalk';
import { UNAVAILABLE_TOOL } from '../errorMessages/toolErrorMessages';
import { TOOL_STARTED, TOOL_STOPPED } from '../infoMessages/toolsMessages';
import { IngredientType } from '../types/types';
import { BaseTools } from './BaseTools';

const INGREDIENT_LOSS = 2 / 10; // what % of the ingredient is lost while it is processed.
export class Slicer extends BaseTools {
    constructor(toolName:string, maxNrOfUse?: number, timeForMaintain?: number, timer?: number) {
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
    startTool(expectedFinalName: string, chefColor: string): Promise<IngredientType[]> {
        const result = this.startProcessingIngredients(chefColor, INGREDIENT_LOSS, this.getToolName() + TOOL_STARTED)
            .then((res) => {
                console.log(chalk.hex(chefColor)(this.getToolName() + TOOL_STOPPED), "\n");
                res.forEach((ingr) => {
                    ingr.finalIngredientName = expectedFinalName;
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
