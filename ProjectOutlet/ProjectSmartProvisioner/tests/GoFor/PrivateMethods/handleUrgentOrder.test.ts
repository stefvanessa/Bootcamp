import { randomUUID } from "crypto";
import { GoForMessages } from "../../../src/config/messagesConfig";
import { getProviders } from "../../../src/config/provider.config";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Provider } from "../../../src/Provider/Provider";
import { makeAUCHAN, makeKAUFLAND, makeLIDL, mockOrder13 } from "../../shared"

jest.mock("../../../src/config/provider.config");
const mockGetProviders = getProviders as jest.MockedFunction<typeof getProviders>;
describe("GoFor -> handleUrgentOrder()", () => {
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
    mockGetProviders.mockReturnValue([LIDL, KAUFLAND, AUCHAN]);
    goFor["goForFunds"] = 3000;
    goFor["boughtQuantity"] = 0;
    goFor["totalSpent"] = 0;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("the result should be handlingUrgentOrder after the flow completes", () => {
    goFor["order"] = { ...mockOrder13 };
    return goFor["handleUrgentOrder"]().then((result) => {
      expect(result).toBe(GoForMessages.handlingUrgentOrder);
    });
  });

  it("should set order status to PAID if one provider fulfills the full quantity", () => {
    goFor["order"] = { ...mockOrder13 };
    return goFor["handleUrgentOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(40);
      expect(goFor["totalSpent"]).toBe(70);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  });

  it("should buy from multiple providers in order until quantity is fulfilled", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BACON,
      requiredQuantity: 35,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["handleUrgentOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(35);
      expect(goFor["totalSpent"]).toBe(340);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  });

  it("should stop buying once the order quantity is fulfilled", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BACON,
      requiredQuantity: 25,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["handleUrgentOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(25);
      expect(goFor["totalSpent"]).toBe(250);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  });

  it("should set order status to PARTIAL_PAID if providers cannot fulfill the full quantity", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BREAD,
      requiredQuantity: 100,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["handleUrgentOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(50);
      expect(goFor["totalSpent"]).toBe(80);
      expect(goFor["order"].status).toBe(OrderStatus.PARTIAL_PAID);
    });
  });

  it("should set order status to CANCELLED if no provider has the ingredient", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.FISH,
      requiredQuantity: 20,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["handleUrgentOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(0);
      expect(goFor["totalSpent"]).toBe(0);
      expect(goFor["order"].status).toBe(OrderStatus.CANCELLED);
    });
  });

  it("should skip providers that do not have the ingredient and buy from the next one", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.LETTUCE,
      requiredQuantity: 10,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    return goFor["handleUrgentOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(10);
      expect(goFor["totalSpent"]).toBe(20);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  });

  it("should add funds automatically if goFor does not have enough money", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BACON,
      requiredQuantity: 35,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    goFor["goForFunds"] = 100;
    return goFor["handleUrgentOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(35);
      expect(goFor["totalSpent"]).toBe(340);
      expect(goFor["goForFunds"]).toBe(60);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  });

  it("should change the order status after the buying flow completes", () => {
    goFor["order"] = {
      id: randomUUID(),
      ingredient: IngredientName.BREAD,
      requiredQuantity: 30,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PROCESSING,
    };
    const finalizeSpy = jest.spyOn(goFor as any, "finalizeOrderStatus");
    return goFor["handleUrgentOrder"]().then(() => {
      expect(finalizeSpy).toHaveBeenCalledTimes(1);
    });
  });
});