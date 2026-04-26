import { ProviderOrder } from "../../../src/Provider/ProviderTypes";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { StorageHandler } from "../../../src/StorageHandler/StorageHandler";
import { Storage } from "../../../src/Storage/Storage";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { activeOrdersHandler, ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { clearActiveOrders } from "../../../src/shared/intermediateObjects";
import { Order } from "../../../src/Order/OrderType";
import { mockProviderOrder3 } from "../../shared";

describe("StorageHandler -> validateProviderOrder", () => {
  let storageHandler: StorageHandler;
  let storageMeat: Storage;
  let providerOrder: ProviderOrder;

  beforeEach(() => {
    storageMeat = new Storage(StorageType.MEAT);
    storageHandler = new StorageHandler([storageMeat]);
    providerOrder = { ...mockProviderOrder3 };
    clearActiveOrders();
    activeOrdersHandler.add(providerOrder.order.id);
  });

  it("should indicate that the current provider order is valid", () => {
    expect(storageHandler["validateProviderOrder"](providerOrder)).toBe(true);
  });

  it("should be invalid if the order object is empty", () => {
    providerOrder.order = {} as Order;
    expect(storageHandler["validateProviderOrder"](providerOrder)).toBe(false);
  });

  it("should be invalid if requiredQuantity is negative", () => {
    providerOrder.order.requiredQuantity = -1;
    expect(storageHandler["validateProviderOrder"](providerOrder)).toBe(false);
  });

  it("should be invalid if sentQuantity is negative", () => {
    providerOrder.sentQuantity = -1;
    expect(storageHandler["validateProviderOrder"](providerOrder)).toBe(false);
  });

  it("should be invalid if order id is not in activeOrdersHandler", () => {
    providerOrder.order.id = "0000";
    expect(storageHandler["validateProviderOrder"](providerOrder)).toBe(false);
  });
});