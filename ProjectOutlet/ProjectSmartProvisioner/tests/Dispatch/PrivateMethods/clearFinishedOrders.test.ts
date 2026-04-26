import { Order } from "../../../src/Order/OrderType";
import { Dispatch } from "../../../src/Dispatch/Dispatch";
import { activeOrdersHandler } from "../../../src/shared/intermediateObjects";
import { mockOrder1, mockOrder2, mockOrder3 } from "../../shared";

describe("Dispatch -> clearFinishedOrders", () => {

  let order1: Order;
  let order2: Order;
  let order3: Order;
  let dispatch: Dispatch;

  beforeEach(() => {
    order1 = { ...mockOrder1 };
    order2 = { ...mockOrder2 };
    order3 = { ...mockOrder3 };
    dispatch = new Dispatch();
  })

  it("should clear the orders that have the COMPLETED or CANCELLED status", () => {
    dispatch["pendingOrders"].push(order1, order2, order3);
    expect(dispatch["clearFinishedOrders"]()).toStrictEqual([order2, order3])
    expect(dispatch["pendingOrders"]).toHaveLength(1);
  });

  it("should not clear any order (no order has been finished yet)", () => {
    dispatch["pendingOrders"].push(order1);
    expect(dispatch["clearFinishedOrders"]()).toStrictEqual([]);
    expect(dispatch["pendingOrders"]).toHaveLength(1);
  });

  it("should remove the order IDs of the deleted orders, from the active orders set", () => {
    dispatch["pendingOrders"].push(order2, order3);
    activeOrdersHandler.add(order2.id);
    activeOrdersHandler.add(order3.id);
    dispatch["clearFinishedOrders"]()
    expect(activeOrdersHandler.has(order2.id)).toBe(false);
    expect(activeOrdersHandler.has(order3.id)).toBe(false);
  })
});
