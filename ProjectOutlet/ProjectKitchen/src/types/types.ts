import { IngredientState, IngredientVariations, ToolVariations } from "../enums/enums";
import { Product } from "../bzl/Product";

export type NewIngredientType = {
    productID: string,
    ingredientID: string,
    name: string,
    quantity: number,
    ingredientNature: IngredientVariations,
    preparationTime: number,
    tool: ToolVariations,
    finalIngredientName: string,
}

export type IngredientType = NewIngredientType & {state: IngredientState}

export type CompletedIngredientType = {
    ingredientID: string,
    productID: string,
    name: string,
    quantity: number
}

export type orderEntryType = {
    product: Product,
    quantity: number
}
