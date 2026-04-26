import { GoFor } from "../../../src/GoFor/GoFor";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { GoForState } from "../../../src/GoFor/GoForState";
import { mockOrder15 } from "../../shared";

jest.mock("../../../src/config/provider.config");
describe("GoFor -> getRemainingQuantity()", () => {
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

  it("should return how much quantity is left to buy", () => {
    goFor["order"] = { ...mockOrder15 };
    goFor["boughtQuantity"] = 15;
    expect(goFor["getRemainingQuantity"]()).toBe(25);
  });
});