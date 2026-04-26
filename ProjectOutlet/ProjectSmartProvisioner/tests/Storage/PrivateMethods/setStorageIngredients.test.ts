import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { Storage } from "../../../src/Storage/Storage";
import { STORAGE_TYPE_CONFIG } from "../../../src/config/storageConfig";

describe("Storage -> setStorageIngredients", () => {
  let storage: Storage;
  let ingredient: IngredientConfig;

  beforeEach(() => {
    storage = new Storage(StorageType.MEAT);
    ingredient = storage["storageIngredients"].get(IngredientName.BACON)!;
    ingredient.maxQuantity = 20;
    ingredient.currentQuantity = 5;
    ingredient.minQuantity = 0;
  });

  it("should populate the storage with the according ingredients", () => {
    const resultIngredients = Array.from(storage["setStorageIngredients"]().keys());
    const meatStorageIngredients = STORAGE_TYPE_CONFIG[storage.storageType].reduce((acc, entry) => {
      acc.push(entry.name)
      return acc;
    }, [] as IngredientName[])

    expect(resultIngredients).toEqual(meatStorageIngredients)
  });

  it("should not populate the storage if any ingredient has an invalid configuration", () => {
    jest.spyOn(storage as any, "validateQuantities").mockReturnValue(false);
    expect(() => storage["setStorageIngredients"]()).toThrow()
  })
});