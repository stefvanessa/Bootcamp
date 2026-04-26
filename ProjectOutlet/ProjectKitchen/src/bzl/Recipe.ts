import { NewIngredientType} from "../types/types";
import { v4 as uuidv4 } from 'uuid';

export class Recipe{
    private productName: string;
    private ingredientList: NewIngredientType[];

    constructor(productName: string, ingredientList: NewIngredientType[]){
        this.productName = productName;
        this.ingredientList = ingredientList;
        this.ingredientList.forEach((i) => {
            i.ingredientID = uuidv4();
        })
    }

    /**
     * @returns {string} The name of the product that the recipe is describing
     */
    getProductName(): string{
        return this.productName;
    }

    /**
     * @returns {NewIngredientType[]} An array with all the ingredients and their specifications from the recipe
     */
    getIngredientList(): NewIngredientType[]{
        return this.ingredientList;
    }
}