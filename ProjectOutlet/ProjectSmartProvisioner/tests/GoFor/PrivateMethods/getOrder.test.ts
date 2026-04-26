import { defaultOrder, ErrorMessages } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Order } from "../../../src/Order/OrderType";
import { mockOrder12, mockOrder13 } from "../../shared";

const urgentOrder1: Order = { ...mockOrder12 }
const urgentOrder2: Order = { ...mockOrder13 }
describe("GoFor -> getOrder()", () => {
  let goFor: GoFor;
  let orderQueue: OrderQueue;
  jest.mock("../../../src/config/provider.config", () => ({
    getProviders: jest.fn(),
  }));

  beforeEach(() => {
    jest.spyOn(global, "setTimeout").mockImplementation((fn: any) => {
      fn();
      return 0 as any;
    })
    goFor = new GoFor();
    goFor["status"] = GoForState.ACTIVE;
    orderQueue = OrderQueue.getInstance();
    orderQueue.queue = [];
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("should assign the next order to GoFor order", () => {
    orderQueue.enqueue(urgentOrder1);
    orderQueue.enqueue(urgentOrder2);
    return goFor["getOrder"]().then(() => {
      expect(goFor.getGoForOrder().status).toBe(OrderStatus.PROCESSING);
    });
  })

  it("The assigned order should have the PROCESSING status", () => {
    orderQueue.enqueue(urgentOrder1);
    orderQueue.enqueue(urgentOrder2);
    return goFor["getOrder"]().then(() => {
      expect(goFor.getGoForOrder().status).toBe(OrderStatus.PROCESSING);
    });
  })

  it("if the queue is empty the result is noOrdersInTheQueue and keeps the order to defaultOrder.", () => {
    return expect(goFor["getOrder"]()).rejects.toThrow(ErrorMessages.noOrdersInTheQueue).then(() => {
      expect(goFor.getGoForOrder()).toBe(defaultOrder);
    });
  })
})