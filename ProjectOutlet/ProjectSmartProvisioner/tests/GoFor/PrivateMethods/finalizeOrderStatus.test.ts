import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { mockOrder10 } from "../../shared";

describe("GoFor -> finalizeOrderStatus()", () => {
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

  it("should set order status to CANCELLED if boughtQuantity is 0", () => {
    goFor["order"] = { ...mockOrder10 };
    goFor["boughtQuantity"] = 0;
    goFor["finalizeOrderStatus"]();
    expect(goFor["order"].status).toBe(OrderStatus.CANCELLED);
  });
  it("should set order status to PAID if full quantity was bought", () => {
    goFor["order"] = { ...mockOrder10 };
    goFor["boughtQuantity"] = 25;
    goFor["finalizeOrderStatus"]();
    expect(goFor["order"].status).toBe(OrderStatus.PAID);
  });
  it("should set order status to PARTIAL_PAID if only part of the quantity was bought", () => {
    goFor["order"] = { ...mockOrder10 };
    goFor["boughtQuantity"] = 8;
    goFor["finalizeOrderStatus"]();
    expect(goFor["order"].status).toBe(OrderStatus.PARTIAL_PAID);
  });
});