import { defaultOrder, defaultTTL, defaultGoForFunds, GoForMessages } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";

describe("GoFor -> resetGoFor()", () => {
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

  it("should reset the goFor back to his default form", () => {
    expect(goFor["resetGoFor"]()).toBe(GoForMessages.goForWasReset);
    expect(goFor["order"]).toBe(defaultOrder);
    expect(goFor["status"]).toBe(GoForState.IDLE);
    expect(goFor["TTL"]).toBe(defaultTTL);
    expect(goFor["goForFunds"]).toBe(defaultGoForFunds);
    expect(goFor["boughtQuantity"]).toEqual(0);
    expect(goFor["totalSpent"]).toEqual(0);
  })
})