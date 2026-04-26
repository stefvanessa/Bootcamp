import { Dispatch } from "../../../src/Dispatch/Dispatch";
import { Order } from "../../../src/Order/OrderType";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { activeOrdersHandler } from "../../../src/shared/intermediateObjects";
import { mockOrder4 } from "../../shared";

describe("Dispatch -> registerOrder", () => {
  let dispatch: Dispatch;
  let order: Order;
  beforeEach(() => {
    dispatch = new Dispatch()
    order = { ...mockOrder4 }
  })

  it("should enqueue the order in the order queue", () => {
    dispatch["registerOrder"](order);
    expect(OrderQueue.getInstance().queue.some(ord => Object.is(ord, order))).toBe(true);
  })

  it("should save the order inside dispatcher's pending orders", () => {
    dispatch["registerOrder"](order);
    expect(dispatch["pendingOrders"].some(ord => Object.is(ord, order))).toBe(true);
  })

  it("should save the order inside the global active orders registry", () => {
    dispatch["registerOrder"](order);
    expect(activeOrdersHandler.has(order.id)).toBe(true);
  })
});