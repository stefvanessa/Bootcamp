import { IngredientName } from "../Ingredient/IngredientEnums";

/**
 * Snapshot of an ingredient's quantity state at the moment a shortage was detected.
 */
export type StorageNotification = {
  id: string;
  ingredient: IngredientName;
  currentQuantity: number;
  minStorageQuantity: number;
  maxStorageQuantity: number;
};
