import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { Storage } from "../../../src/Storage/Storage";
import { StorageType } from "../../../src/Storage/StorageEnums";

describe("Storage -> validateStorageType", () => {
  let storage: Storage;
  let ingredient: IngredientConfig;
  beforeEach(() => {
    storage = new Storage(StorageType.MEAT);
    ingredient = storage["storageIngredients"].get(IngredientName.BACON)!;
    ingredient.maxQuantity = 20;
    ingredient.currentQuantity = 5;
    ingredient.minQuantity = 0;
  });

  it("should indicate that the current storage type is valid", () => {
    expect(storage["validateStorageType"]()).toBe(true);
  });

  it("should not validate if the storage type is unknown", () => {
    expect(() => new Storage("AIRPLANES" as StorageType)).toThrow();
  });
});
