import { OrderQueue } from "../../../src/Order/OrderQueue"
import { Order } from "../../../src/Order/OrderType"
import { mockOrder12, mockOrder13, mockOrder18, mockOrder19 } from "../../shared"

const urgentOrder1: Order = { ...mockOrder12 }
const urgentOrder2: Order = { ...mockOrder13 }
const batchingOrder1: Order = { ...mockOrder18 }
const batchingOrder2: Order = { ...mockOrder19 }
describe("OrderQueue -> dequeue()", () => {
  let orderQueue: OrderQueue;
  beforeEach(() => {
    orderQueue = OrderQueue.getInstance();
    orderQueue.queue = [];
  });
  it("should remove the the order at the head of the queue, that is the most urgent", () => {
    orderQueue.enqueue(urgentOrder1);
    orderQueue.enqueue(urgentOrder2);
    orderQueue.enqueue(batchingOrder1);
    orderQueue.enqueue(batchingOrder2);
    const result = orderQueue.dequeue();
    const result2 = orderQueue.dequeue();
    const isTheArray = orderQueue.queue.find((element) => element === result);
    expect(isTheArray).toEqual(undefined);
    const isTheArray2 = orderQueue.queue.find((element) => element === result2);
    expect(isTheArray2).toEqual(undefined);
  })

  it("should update the head  with the next order in the queue", () => {
    orderQueue.enqueue(urgentOrder1);
    orderQueue.enqueue(urgentOrder2);
    orderQueue.enqueue(batchingOrder1);
    orderQueue.enqueue(batchingOrder2);
    orderQueue.dequeue();
    expect(orderQueue.head).toBe(urgentOrder2);
    orderQueue.dequeue();
    expect(orderQueue.head).toBe(batchingOrder1);
    orderQueue.dequeue();
    expect(orderQueue.head).toBe(batchingOrder2);
    orderQueue.dequeue();
    expect(orderQueue.head).toEqual({});
  })

  it("the result should be the removed order", () => {
    orderQueue.enqueue(urgentOrder1);
    orderQueue.enqueue(urgentOrder2);
    orderQueue.enqueue(batchingOrder1);
    orderQueue.enqueue(batchingOrder2);
    const result = orderQueue.dequeue();
    expect(result).toBe(urgentOrder1);
    const result2 = orderQueue.dequeue();
    expect(result2).toBe(urgentOrder2);
  })

  it("if the queue is empty, the result should be an error with a message that says that the orderQueue is empty .", () => {
    expect(() => orderQueue.dequeue()).toThrow();

  })
}
)