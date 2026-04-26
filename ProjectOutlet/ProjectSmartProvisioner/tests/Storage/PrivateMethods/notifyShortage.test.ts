import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { Storage } from "../../../src/Storage/Storage";
import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { notificationQueue } from "../../../src/shared/intermediateObjects";
import { mockNotification8 } from "../../shared";
import { URGENT_THRESHOLD } from "../../../src/config/storageConfig";

describe("Storage -> notifyShortage", () => {
  let storage: Storage;
  let ingredient: IngredientConfig;
  let notification: StorageNotification;

  beforeEach(() => {
    jest.spyOn(global, "setTimeout").mockImplementation((fn: any) => {
      fn();
      return 0 as any;
    })

    storage = new Storage(StorageType.MEAT);
    ingredient = storage["storageIngredients"].get(IngredientName.BACON)!;
    ingredient.maxQuantity = 100;
    ingredient.currentQuantity = URGENT_THRESHOLD - 1;
    ingredient.minQuantity = 0;
    notification = { ...mockNotification8 };
    notificationQueue.length = 0;
    storage["notifiedIngredients"].clear();
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("should create a notification for the given ingredient", () => {
    return storage["notifyShortage"](IngredientName.BACON).then(result => {
      result.id = "1234";
      expect(result).toEqual(notification)
    })
  });

  it("should notify the shortage", () => {
    return storage["notifyShortage"](IngredientName.BACON).then(() => {
      expect(notificationQueue.length).toBe(1);
    });
  });
});