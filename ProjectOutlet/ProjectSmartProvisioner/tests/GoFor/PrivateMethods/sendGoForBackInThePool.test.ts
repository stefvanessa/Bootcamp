import { GoForMessages, goForPoolInstance } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";

describe("GoFor -> sendGoForBackInThePool()", () => {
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

  it("should add the goFor back to the GoForPool", () => {
    expect(goFor["sendGoForBackInThePool"]()).toBe(GoForMessages.goForBackInThePool);
    expect(goForPoolInstance.getGoFors().includes(goFor)).toBe(true);
  })
})