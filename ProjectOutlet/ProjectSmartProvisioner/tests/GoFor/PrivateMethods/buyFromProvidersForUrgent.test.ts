import { randomUUID } from "crypto";
import { GoForMessages } from "../../../src/config/messagesConfig";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Provider } from "../../../src/Provider/Provider";
import { makeAUCHAN, makeKAUFLAND, makeLIDL } from "../../shared"

jest.mock("../../../src/config/provider.config");
describe("GoFor -> buyFromProviderForUrgent()", () => {
  let goFor: GoFor;
  let orderQueue: OrderQueue;
  jest.mock("../../../src/config/provider.config", () => ({
    getProviders: jest.fn(),
  }));
  let LIDL: Provider;
  let KAUFLAND: Provider;
  let AUCHAN: Provider;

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
    KAUFLAND = makeKAUFLAND();
    AUCHAN = makeAUCHAN();
    goFor["goForFunds"] = 2000;
    goFor["boughtQuantity"] = 0;
    goFor["totalSpent"] = 0;
  });

  it("should buy from provider if the provider has the ingredient", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BACON,
      requiredQuantity: 20,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["buyFromProviderForUrgent"](LIDL, 0, 3).then((result) => {
      expect(result).toBe(GoForMessages.urgentOrderPaid);
      expect(goFor["boughtQuantity"]).toBe(20);
      expect(goFor["totalSpent"]).toBe(200);
      expect(goFor["goForFunds"]).toBe(1800);
    });
  });

  it("if the first provider does not have enough quantity should buy from the next provider only the remaining quantity", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BACON,
      requiredQuantity: 30,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    goFor["boughtQuantity"] = 25;
    return goFor["buyFromProviderForUrgent"](KAUFLAND, 1, 3).then((result) => {
      expect(result).toBe(GoForMessages.urgentOrderPaid);
      expect(goFor["boughtQuantity"]).toBe(30);
      expect(goFor["totalSpent"]).toBe(45);
      expect(goFor["goForFunds"]).toBe(1955);
    });
  });

  it("should do nothing if provider does not have the ingredient", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.FISH,
      requiredQuantity: 20,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["buyFromProviderForUrgent"](LIDL, 0, 3).then((result) => {
      expect(result).toBe(GoForMessages.providerCanNotSupplyIngredient);
      expect(goFor["boughtQuantity"]).toBe(0);
      expect(goFor["totalSpent"]).toBe(0);
      expect(goFor["goForFunds"]).toBe(2000);
    });
  })

  it("should do nothing if provider has 0 quantity for that ingredient", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.LETTUCE,
      requiredQuantity: 10,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["buyFromProviderForUrgent"](KAUFLAND, 1, 3).then((result) => {
      expect(result).toBe(GoForMessages.providerCanNotSupplyIngredient);
      expect(goFor["boughtQuantity"]).toBe(0);
      expect(goFor["totalSpent"]).toBe(0);
      expect(goFor["goForFunds"]).toBe(2000);
    });
  });

  it("should add funds automatically if goFor does not have enough money", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BACON,
      requiredQuantity: 20,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    goFor["goForFunds"] = 50;
    return goFor["buyFromProviderForUrgent"](LIDL, 0, 3).then((result) => {
      expect(result).toBe(GoForMessages.urgentOrderPaid);
      expect(goFor["boughtQuantity"]).toBe(20);
      expect(goFor["totalSpent"]).toBe(200);
      expect(goFor["goForFunds"]).toBe(50);
    });
  });
});