import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { mockOrder15 } from "../../shared";

describe("GoFor -> isOrderQuantityFulfilled()", () => {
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
  })

  it("if the order quantity is fulfilled then the result is true", () => {
    goFor["order"] = { ...mockOrder15 };
    goFor["boughtQuantity"] = 40;
    expect(goFor["isOrderQuantityFulfilled"]()).toBe(true);
  });

  it("if the order quantity is NOT fulfilled then the result is false", () => {
    goFor["order"] = { ...mockOrder15 };
    goFor["boughtQuantity"] = 10;
    expect(goFor["isOrderQuantityFulfilled"]()).toBe(false);
  });
});