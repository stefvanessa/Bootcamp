import { defaultOrder } from "../../../src/config/messagesConfig";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Order } from "../../../src/Order/OrderType";
import { mockOrder12, mockOrder13, mockOrder18, mockOrder19 } from "../../shared";

const urgentOrder1: Order = { ...mockOrder12 }
const urgentOrder2: Order = { ...mockOrder13 }
const batchingOrder1: Order = { ...mockOrder18 }
const batchingOrder2: Order = { ...mockOrder19 }
describe("OrderQueue -> enqueue()", () => {
  let orderQueue: OrderQueue;
  beforeEach(() => {
    orderQueue = OrderQueue.getInstance();
    orderQueue.queue = [];
  });
  it("should add a new order at the end of the order queue", () => {
    const order = defaultOrder;
    orderQueue.enqueue(order);
    expect(orderQueue.queue[orderQueue.queue.length - 1]).toBe(order);
  })

  it("should not add orders that are already in the orderQueue.", () => {
    orderQueue.enqueue(urgentOrder1);
    expect(() => orderQueue.enqueue(urgentOrder1)).toThrow();

  })

  it("should update the tail after adding an order with the last order in the queue", () => {
    const order = defaultOrder;
    orderQueue.enqueue(order);
    expect(orderQueue.tail).toBe(order);
  })

  it("If the length of the orderQueue is 1, then it should set head equal to tail when the first order is inserted", () => {
    const order = defaultOrder;
    orderQueue.enqueue(order);
    expect(orderQueue.head).toBe(orderQueue.tail);
  })

  it("should place urgent orders first, before batching orders.", () => {
    orderQueue.enqueue(batchingOrder1);
    orderQueue.enqueue(urgentOrder1);
    orderQueue.enqueue(batchingOrder2);
    orderQueue.enqueue(urgentOrder2);
    const firstBatchingIndex = orderQueue.queue.findIndex(
      order => order.priority === OrderPriority.BATCH
    );
    const lastUrgentIndex = orderQueue.queue
      .map(order => order.priority)
      .lastIndexOf(OrderPriority.URGENT);

    expect(firstBatchingIndex).toBeGreaterThanOrEqual(0);
    expect(lastUrgentIndex).toBeGreaterThanOrEqual(0);
    expect(lastUrgentIndex).toBeLessThan(firstBatchingIndex);
  })


}

)