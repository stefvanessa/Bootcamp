import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { IngredientConfig } from "../../../src/Ingredient/IngredientTypes";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { Storage } from "../../../src/Storage/Storage";
import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { BATCH_THRESHOLD, URGENT_THRESHOLD } from "../../../src/config/storageConfig";
import { notificationQueue } from "../../../src/shared/intermediateObjects";
import { mockNotification6 } from "../../shared";

describe("Storage -> detectShortages", () => {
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
    ingredient.currentQuantity = BATCH_THRESHOLD - 1;
    ingredient.minQuantity = 0;
    storage["notifiedIngredients"].clear();
    notification = { ...mockNotification6 };
    notificationQueue.length = 0;
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("should detect any shortage", () => {
    return expect(storage["detectShortages"]()).resolves.toBe(1);
  });

  it("should not detect any shortages", () => { //nnn
    ingredient.currentQuantity = BATCH_THRESHOLD + 1;
    return expect(storage["detectShortages"]()).resolves.toBe(0);
  });

  it("should NOT detect a shortage if there is already a notification for that ingredient", () => {
    storage["notifiedIngredients"].set(IngredientName.BACON, { ...notification })
    return expect(storage["detectShortages"]()).resolves.toBe(0)
  });

  it("should detect a shortage if the level for the ingredient that already has a notification changed (BATCH level -> URGENT level)", () => {
    storage["notifiedIngredients"].set(IngredientName.BACON, { ...notification })
    ingredient.currentQuantity = URGENT_THRESHOLD - 1;
    return expect(storage["detectShortages"]()).resolves.toBe(1);
  })
});