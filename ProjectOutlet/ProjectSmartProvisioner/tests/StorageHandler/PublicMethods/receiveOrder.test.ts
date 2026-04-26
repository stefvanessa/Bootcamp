import { StorageHandler } from "../../../src/StorageHandler/StorageHandler";
import { Storage } from "../../../src/Storage/Storage";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderOrder } from "../../../src/Provider/ProviderTypes";
import { StorageHandlerState } from "../../../src/StorageHandler/StorageHandlerEnums";
import { clearActiveOrders, activeOrdersHandler, ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockProviderOrder } from "../../shared";


describe("StorageHandler -> receiveOrder", () => {
  let storageHandler: StorageHandler;
  let storageMeat: Storage;
  let providerOrder: ProviderOrder;

  beforeEach(() => {
    storageMeat = new Storage(StorageType.MEAT);
    storageMeat["storageIngredients"].get(IngredientName.BACON)!.currentQuantity = 0;
    storageMeat["storageIngredients"].get(IngredientName.BACON)!.maxQuantity = 10;
    storageHandler = new StorageHandler([storageMeat]);
    jest.spyOn(global, "setTimeout").mockImplementation((fn: any) => { fn(); return 0 as any; });
    providerOrder = { ...mockProviderOrder, isFinalOrder: true };
    clearActiveOrders();
    activeOrdersHandler.add(providerOrder.order.id);
    ordersFromProviders.length = 0;
    ordersFromProviders.push(providerOrder);
  });

  afterEach(() => {
    jest.restoreAllMocks()
  });

  it("should not receive the order if currently BUSY", () => {
    storageHandler["currentState"] = StorageHandlerState.BUSY;
    return expect(storageHandler.receiveOrder()).resolves.toBe(false);
  });

  it("should not start processing if the provider order is invalid", () => {
    jest.spyOn(storageHandler as any, "validateProviderOrder").mockReturnValue(false);
    return expect(storageHandler.receiveOrder()).resolves.toBe(false);
  });

  it("should start processing hte order if it is valid", () => {
    return expect(storageHandler.receiveOrder()).resolves.toBe(true);
  });

  it("should always be IDLE after processing", () => {
    return storageHandler.receiveOrder().then(() => {
      expect(storageHandler["currentState"]).toBe(StorageHandlerState.IDLE);
    });

  });
});