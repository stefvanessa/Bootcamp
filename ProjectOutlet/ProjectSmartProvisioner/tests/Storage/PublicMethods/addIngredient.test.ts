import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { Storage } from "../../../src/Storage/Storage";
import { StorageType } from "../../../src/Storage/StorageEnums";

describe("Storage -> addIngredients", () => {
  let storage: Storage;
  let ingredient: IngredientConfig;
  beforeEach(() => {
    storage = new Storage(StorageType.MEAT);
    ingredient = storage["storageIngredients"].get(IngredientName.BACON)!;
    ingredient.maxQuantity = 20;
    ingredient.currentQuantity = 5;
    ingredient.minQuantity = 0;
  });

  it("should add units to the storage", () => {
    expect(storage.addIngredient(IngredientName.BACON, 5)).toBe(5);
  })

  it("should not add ingredients that don't exist in the storage", () => {
    expect(() => storage.addIngredient(IngredientName.CARROT, 3)).toThrow()
  })

  it("should not add negative amounts of ingredients", () => {
    expect(() => storage.addIngredient(IngredientName.BACON, -3)).toThrow()
  })

  it("should not add more ingredients than the storage can hold", () => {
    expect(() => storage.addIngredient(IngredientName.BACON, 3000)).toThrow()
  })
});