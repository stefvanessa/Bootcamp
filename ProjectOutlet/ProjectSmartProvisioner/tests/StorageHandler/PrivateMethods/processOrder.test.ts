import { ProviderOrder } from "../../../src/Provider/ProviderTypes";
import { StorageType } from "../../../src/Storage/StorageEnums";
import { StorageHandler } from "../../../src/StorageHandler/StorageHandler";
import { Storage } from "../../../src/Storage/Storage";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { mockProviderOrder1, mockProviderOrder2 } from "../../shared";

describe("StorageHandler -> processOrder", () => {
  let storageHandler: StorageHandler;
  let storageMeat: Storage;
  let wrongProviderOrder: ProviderOrder;
  let correctProviderOrder: ProviderOrder;

  beforeEach(() => {
    storageMeat = new Storage(StorageType.MEAT);
    storageMeat["storageIngredients"].get(IngredientName.BACON)!.currentQuantity = 0;
    storageMeat["storageIngredients"].get(IngredientName.BACON)!.maxQuantity = 30;
    storageHandler = new StorageHandler([storageMeat]);

    jest.spyOn(global, "setTimeout").mockImplementation((fn: any) => {
      fn(); return 0 as any;
    });

    wrongProviderOrder = { ...mockProviderOrder1 };
    correctProviderOrder = { ...mockProviderOrder2 }
  });

  afterEach(() => {
    jest.restoreAllMocks()
  });

  it("should not process the order if the storage for the ingredient is not found", () => {
    return expect(storageHandler["processOrder"](wrongProviderOrder)).rejects.toThrow();
  });

  it("should refill the storage with the accumulated amount", () => {
    return storageHandler["processOrder"](correctProviderOrder).then(() => {
      expect(storageMeat["storageIngredients"].get(IngredientName.BACON)!.currentQuantity).toBe(20);
    });
  });

  it("should mark the order as COMPLETED after refill", () => {
    return storageHandler["processOrder"](correctProviderOrder).then(() => {
      expect(correctProviderOrder.order.status).toBe(OrderStatus.COMPLETED);
    });
  });

  it("should delete the order from incompleteOrders after refill", () => {
    return storageHandler["processOrder"](correctProviderOrder).then(() => {
      expect(storageHandler["incompleteOrders"].has(correctProviderOrder.order.id)).toBe(false);
    });
  });

  it("should not refill and keep accumulating if not the final order", () => {
    correctProviderOrder = { ...correctProviderOrder, sentQuantity: 10, isFinalOrder: false };
    return storageHandler["processOrder"](correctProviderOrder).then((result) => {
      expect(result).toBe(false);
      expect(storageHandler["incompleteOrders"].get(correctProviderOrder.order.id)).toBe(10);
    });
  });
});