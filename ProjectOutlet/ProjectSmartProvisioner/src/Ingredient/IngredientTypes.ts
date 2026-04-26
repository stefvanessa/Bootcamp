import { IngredientName } from "./IngredientEnums";

/** Base for each ingredient */
type Ingredient = {
    name: IngredientName;
};

/** Represents the properties that are available only for ProviderIngredient objects */
export type StorageIngredient = Ingredient & {
    currentQuantity: number;
    minQuantity: number;
    maxQuantity: number;
};

/** Represents the properties that are available only for ProviderIngredient objects */
export type ProviderIngredient = Ingredient & {
    price: number;
    quantity: number;
    stockLimit: number;
};

/** Represents the properties assigned to an ingredient */
export type IngredientConfig = {
    currentQuantity: number;
    minQuantity: number,
    maxQuantity: number
}