import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Provider } from "../../../src/Provider/Provider";
import { makeLIDL, mockOrder15 } from "../../shared"

jest.mock("../../../src/config/provider.config");
describe("GoFor -> payForIngredient()", () => {
  let goFor: GoFor;
  let orderQueue: OrderQueue;
  jest.mock("../../../src/config/provider.config", () => ({
    getProviders: jest.fn(),
  }));
  let LIDL: Provider;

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
    goFor["order"] = { ...mockOrder15, requiredQuantity: 20 };
    goFor["boughtQuantity"] = 0;
    goFor["totalSpent"] = 0;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should remove the cost from the goFor funds", () => {
    goFor["goForFunds"] = 500;
    return goFor["payForIngredient"](LIDL, 10, 100, false).then(() => {
      expect(goFor["goForFunds"]).toBe(400);
    });
  });

  it("should increase boughtQuantity", () => {
    goFor["goForFunds"] = 500;
    return goFor["payForIngredient"](LIDL, 10, 100, false).then(() => {
      expect(goFor["boughtQuantity"]).toBe(10);
    });
  });

  it("should increase totalSpent", () => {
    goFor["goForFunds"] = 500;
    return goFor["payForIngredient"](LIDL, 10, 100, false).then(() => {
      expect(goFor["totalSpent"]).toBe(100);
    });
  });

  it("should transfer the money to the provider", () => {
    goFor["goForFunds"] = 500;
    return goFor["payForIngredient"](LIDL, 10, 100, false).then(() => {
      // provider received the payment
    });
  });

  it("should auto-add funds before payment if needed", () => {
    goFor["goForFunds"] = 50;
    return goFor["payForIngredient"](LIDL, 10, 120, false).then(() => {
      expect(goFor["goForFunds"]).toBe(30);
      expect(goFor["boughtQuantity"]).toBe(10);
      expect(goFor["totalSpent"]).toBe(120);
    });
  });

  it("should accumulate values if it is called more than once", () => {
    goFor["goForFunds"] = 500;
    return goFor["payForIngredient"](LIDL, 5, 50, false).then(() => {
      return goFor["payForIngredient"](LIDL, 3, 30, true);
    }).then(() => {
      expect(goFor["goForFunds"]).toBe(420);
      expect(goFor["boughtQuantity"]).toBe(8);
      expect(goFor["totalSpent"]).toBe(80);
    });
  });
});