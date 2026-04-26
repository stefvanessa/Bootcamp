import { OrderQueue } from "../../../src/Order/OrderQueue";

describe("OrderQueue -> getInstance()", () => {
  it("the result should be the same instance of the OrderQueue every time", () => {
    const orderQueue1 = OrderQueue.getInstance();
    const orderQueue2 = OrderQueue.getInstance();
    expect(orderQueue2).toBe(orderQueue1);
  })
}
)