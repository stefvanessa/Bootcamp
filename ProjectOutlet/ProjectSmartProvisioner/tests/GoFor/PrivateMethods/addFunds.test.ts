import { ErrorMessages, GoForMessages } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";

describe("GoFor -> addFunds()", () => {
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

  it("should update goForFunds  with the new funds after the added amount", () => {
    const amount = 10;
    goFor["goForFunds"] = 5;
    expect(goFor["addFunds"](amount)).toBe(GoForMessages.addedGoForFunds);
    expect(goFor["goForFunds"]).toEqual(15);
  })
  it("If the amount is NOT a positive number, the result should be invalidAmount", () => {
    const amount = -10;
    expect(() => goFor["addFunds"](amount)).toThrow(ErrorMessages.invalidAmount);
  })
})