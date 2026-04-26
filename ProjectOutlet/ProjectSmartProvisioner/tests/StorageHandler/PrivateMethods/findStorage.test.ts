import { StorageHandler } from "../../../src/StorageHandler/StorageHandler";
import { Storage } from "../../../src/Storage/Storage"
import { StorageType } from "../../../src/Storage/StorageEnums";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";

describe("StorageHandler -> findStorage", () => {
  let storageHandler: StorageHandler;
  let storageMeat: Storage;
  let storageRaw: Storage;

  beforeEach(() => {
    storageMeat = new Storage(StorageType.MEAT);
    storageRaw = new Storage(StorageType.RAW);
    storageHandler = new StorageHandler([storageMeat, storageRaw]);
  });

  it("should find the storage of the given ingredient", () => {
    expect(storageHandler["findStorage"](IngredientName.BACON)).toBe(storageMeat);
  })

  it("should not find the storage of the given ingredient", () => {
    expect(storageHandler["findStorage"]("airplane" as IngredientName)).toBeUndefined();
  })
})