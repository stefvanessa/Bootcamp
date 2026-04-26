import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { Dispatch } from "../../../src/Dispatch/Dispatch";
import { Order } from "../../../src/Order/OrderType";
import { mockNotification, mockOrder4 } from "../../shared";

describe("Dispatch -> computeFinalQuantity", () => {
  let dispatch: Dispatch;
  let notification: StorageNotification;
  let order: Order;
  beforeEach(() => {
    dispatch = new Dispatch();
    notification = { ...mockNotification }
    order = { ...mockOrder4 }
    dispatch["pendingOrders"].push(order)
  })

  it("should compute the quantity that will be ordered while taking in consideration the already ordered amount", () => {
    expect(dispatch["computeFinalQuantity"](notification)).toBe(40)
  })
});