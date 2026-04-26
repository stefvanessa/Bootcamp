import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { Storage } from "../../../src/Storage/Storage";
import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { URGENT_THRESHOLD } from "../../../src/config/storageConfig";
import { mockNotification7 } from "../../shared";

describe("Storage -> evaluateShortage", () => {
  let storage: Storage;
  let ingredient: IngredientConfig;
  let notification: StorageNotification;

  beforeEach(() => {
    storage = new Storage(StorageType.MEAT);
    ingredient = storage["storageIngredients"].get(IngredientName.BACON)!;
    ingredient.maxQuantity = 100;
    ingredient.minQuantity = 0;
    storage["storageIngredients"].clear();
    storage["notifiedIngredients"].clear();
    notification = { ...mockNotification7 };
  });

  it("should indicate that the shortage can be notified (priority changed from BATCH to URGENT)", () => {
    storage["notifiedIngredients"].set(IngredientName.BACON, notification);
    expect(storage["evaluateShortage"](IngredientName.BACON, URGENT_THRESHOLD - 1)).toBe(true);
  });

  it("should indicate that the shortage can be notified (priority changed from URGENT to BATCH)", () => {
    notification.currentQuantity = URGENT_THRESHOLD - 1;
    storage["notifiedIngredients"].set(IngredientName.BACON, notification);
    expect(storage["evaluateShortage"](IngredientName.BACON, URGENT_THRESHOLD + 1)).toBe(true);
  });

  it("should indicate the shortage must not be notified (priority is still BATCH)", () => {
    storage["notifiedIngredients"].set(IngredientName.BACON, notification);
    expect(storage["evaluateShortage"](IngredientName.BACON, URGENT_THRESHOLD + 1)).toBe(false);
  })

  it("should indicate the shortage must not be notified (priority is still URGENT)", () => {
    notification.currentQuantity = URGENT_THRESHOLD - 1;
    storage["notifiedIngredients"].set(IngredientName.BACON, notification);
    expect(storage["evaluateShortage"](IngredientName.BACON, URGENT_THRESHOLD - 1)).toBe(false);
  })

});