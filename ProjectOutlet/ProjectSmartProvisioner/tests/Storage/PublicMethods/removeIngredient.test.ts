import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { Storage } from "../../../src/Storage/Storage";
import { StorageType } from "../../../src/Storage/StorageEnums";

describe("Storage -> removeIngredients", () => {
  let storage: Storage;
  let ingredient: IngredientConfig;
  beforeEach(() => {
    jest.spyOn(global, "setTimeout").mockImplementation((fn: any) => {
      fn();
      return 0 as any;
    })

    storage = new Storage(StorageType.MEAT);
    ingredient = storage["storageIngredients"].get(IngredientName.BACON)!;
    ingredient.maxQuantity = 20;
    ingredient.currentQuantity = 5;
    ingredient.minQuantity = 0;
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("should remove units from the storage", () => {
    return expect(storage.removeIngredient(IngredientName.BACON, 5)).resolves.toBe(5);
  })

  it("should not remove ingredients that don't exist in the storage", () => {
    return expect(storage.removeIngredient(IngredientName.CARROT, 3)).rejects.toThrow()
  })

  it("should not remove negative amounts of ingredients", () => {
    return expect(storage.removeIngredient(IngredientName.BACON, -3)).rejects.toThrow()
  })

  it("should not remove more ingredients that the storage contains", () => {
    return expect(storage.removeIngredient(IngredientName.BACON, 3000)).rejects.toThrow()
  })
});