import { ErrorMessages, GoForMessages } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Provider } from "../../../src/Provider/Provider";
import { makeLIDL } from "../../shared"

jest.mock("../../../src/config/provider.config");

describe("GoFor -> removeFunds()", () => {
  let goFor: GoFor;
  let orderQueue: OrderQueue;
  let LIDL: Provider;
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
    LIDL = makeLIDL();
  });

  it("it should update goForFunds  with the new funds after the removed amount", () => {
    const amount = 10;
    goFor["goForFunds"] = 25;
    expect(goFor["removeFunds"](amount)).toBe(GoForMessages.removedFunds);
    expect(goFor["goForFunds"]).toEqual(15);
  })

  it("If the amount is NOT a positive number, then the result is invalidAmount", () => {
    const amount = -10;
    expect(() => goFor["removeFunds"](amount)).toThrow(ErrorMessages.invalidAmount);
  })

  it("If the amount is larger then the current funds, then the result is invalidAmount", () => {
    const amount = 10;
    goFor["goForFunds"] = 5;
    expect(() => goFor["removeFunds"](amount)).toThrow(ErrorMessages.invalidAmount);
  })
})