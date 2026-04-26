import { ErrorMessages, orderCanceled } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { mockOrder15 } from "../../shared";

describe("GoFor -> manageCanceledOrder()", () => {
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

  it("should set order status to CANCELLED if nothing was bought", () => {
    goFor["order"] = { ...mockOrder15 };
    goFor["boughtQuantity"] = 0;
    expect(goFor["manageCanceledOrder"]()).toBe(orderCanceled);
    expect(goFor["order"].status).toBe(OrderStatus.CANCELLED);
  });

  it("should throw canNotCancelOrder if some quantity was already bought", () => {
    goFor["order"] = { ...mockOrder15 };
    goFor["boughtQuantity"] = 10;
    expect(() => goFor["manageCanceledOrder"]()).toThrow(ErrorMessages.canNotCancelOrder);
  });
});