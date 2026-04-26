import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";

describe("GoFor -> ensureEnoughFunds(cost)", () => {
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

  it("should add money until enough money exists in the GoFor funds", () => {
    goFor["goForFunds"] = 100;
    const cost = 300;
    goFor["ensureEnoughFunds"](cost);
    expect(goFor["goForFunds"]).toEqual(300);
  });
})