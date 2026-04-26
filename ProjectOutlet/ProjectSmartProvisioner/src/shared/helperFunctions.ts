import { IngredientName } from "../Ingredient/IngredientEnums";
import { Provider } from "../Provider/Provider";
import { ProviderNames } from "../Provider/ProviderEnums";

/**
 * Computes how far currentValue sits between minValue and maxValue, expressed as a percentage.
 * Supports non-zero minimums, for example a storage with minQuantity = 5 and maxQuantity = 25
 * treats 5 as 0% and 25 as 100%.
 * @param currentValue The value to convert
 * @param maxValue The upper bound of the range (represents 100%)
 * @param minValue The lower bound of the range (represents 0%)
 * @returns {number} A number between 0 and 100 (may exceed bounds if currentValue is out of range)
 */
export function calculatePercentage(
  currentValue: number,
  maxValue: number,
  minValue: number,
): number {
  const percentage: number =
    ((currentValue - minValue) / (maxValue - minValue)) * 100;
  return percentage;
}

export function checkQuantityFields(minQuantity: number, maxQuantity: number, currentQuantity: number): boolean {
  if (maxQuantity < 0 || minQuantity < 0 || currentQuantity < 0) {
    return false;
  } else if (minQuantity >= maxQuantity) {
    return false;
  } else if (!(currentQuantity <= maxQuantity && currentQuantity >= minQuantity)) {
    return false;
  } else {
    return true;
  }
}

