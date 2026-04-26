import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { Storage } from "../../../src/Storage/Storage";

describe("Storage -> validateQuantities", () => {
  let storage: Storage;
  let ingredient: IngredientConfig;

  beforeEach(() => {
    storage = new Storage(StorageType.MEAT);
    ingredient = storage["storageIngredients"].get(IngredientName.BACON)!;
    ingredient.maxQuantity = 20;
    ingredient.currentQuantity = 5;
    ingredient.minQuantity = 0;
  });

  it("should validate the ingredient", () => {
    expect(storage["validateQuantities"](ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)).toBe(true)
  })
  it("should NOT validate if minimum quantity is negative", () => {
    ingredient.minQuantity = -1
    expect(storage["validateQuantities"](ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)).toBe(false);
  });
  it("should NOT validate if maximum quantity is negative", () => {
    ingredient.maxQuantity = -1
    expect(storage["validateQuantities"](ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)).toBe(false);
  });
  it("should NOT validate if current quantity is negative", () => {
    ingredient.currentQuantity = -1
    expect(storage["validateQuantities"](ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)).toBe(false);
  });
  it("should NOT validate if min quantity is not less than max quantity", () => {
    ingredient.minQuantity = ingredient.maxQuantity
    expect(storage["validateQuantities"](ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)).toBe(false);
  });
  it("should NOT validate if current quantity is less than min quantity", () => {
    ingredient.currentQuantity = ingredient.minQuantity - 1;
    expect(storage["validateQuantities"](ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)).toBe(false);
  });
  it("should NOT validate if current quantity is greater than max quantity", () => {
    ingredient.currentQuantity = ingredient.maxQuantity + 1;
    expect(storage["validateQuantities"](ingredient.minQuantity, ingredient.maxQuantity, ingredient.currentQuantity)).toBe(false);
  });
});