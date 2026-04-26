import { StorageHandler } from "../../../src/StorageHandler/StorageHandler";
import { Storage } from "../../../src/Storage/Storage";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderOrder } from "../../../src/Provider/ProviderTypes";
import { mockProviderOrder } from "../../shared";

describe("StorageHandler -> accumulateOrderIngredients", () => {
  let storageHandler: StorageHandler;
  let storageMeat: Storage;
  let providerOrder: ProviderOrder;

  beforeEach(() => {
    storageMeat = new Storage(StorageType.MEAT)
    storageMeat["storageIngredients"].get(IngredientName.BACON)!.maxQuantity = 10;
    storageMeat["storageIngredients"].get(IngredientName.BACON)!.currentQuantity = 5;
    storageHandler = new StorageHandler([storageMeat]);
    providerOrder = { ...mockProviderOrder }
    storageHandler["incompleteOrders"].set(providerOrder.order.id, 5)
  })


  it("should increase the accumulated quantity with the amount from the given provider order", () => {
    expect(storageHandler["accumulateOrderIngredients"](providerOrder)).toBe(5)
  })

  it("should update the incompleteOrders map with the received quantity", () => {
    storageHandler["accumulateOrderIngredients"](providerOrder);
    expect(storageHandler["incompleteOrders"].get(providerOrder.order.id)).toBe(5)
  })
})