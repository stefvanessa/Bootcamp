import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { Order } from "../../../src/Order/OrderType";
import { Provider } from "../../../src/Provider/Provider";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { getProviders } from "../../../src/config/provider.config";
import { makeAUCHAN, makeKAUFLAND, makeLIDL, mockOrder11 } from "../../shared"

jest.mock("../../../src/config/provider.config");
const mockGetProviders = getProviders as jest.MockedFunction<typeof getProviders>;
describe("GoFor -> buyOrder()", () => {
  let goFor: GoFor;
  let orderQueue: OrderQueue;
  jest.mock("../../../src/config/provider.config", () => ({
    getProviders: jest.fn(),
  }));
  let LIDL: Provider;
  let KAUFLAND: Provider;
  let AUCHAN: Provider;
  let order: Order;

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
    order = { ...mockOrder11 };
    goFor["goForFunds"] = 1000;
    goFor["boughtQuantity"] = 0;
    goFor["totalSpent"] = 0;
    orderQueue.queue = [];
  });

  afterEach(() => {
    jest.clearAllMocks();
  })

  it("if order is urgent and provider has full quantity, then buy all from that provider", () => {
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(30);
      expect(goFor["totalSpent"]).toBe(60);
      expect(goFor["goForFunds"]).toBe(940);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  })

  it("if order is urgent and no single provider has full quantity then it splits  the order across providers", () => {
    order.ingredient = IngredientName.BACON;
    order.requiredQuantity = 35;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(35);
      expect(goFor["totalSpent"]).toBe(340);
      expect(goFor["goForFunds"]).toBe(660);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  })

  it("if order is BATCH and single provider has full quantity then picks cheapest", () => {
    order.ingredient = IngredientName.BACON;
    order.requiredQuantity = 25;
    order.priority = OrderPriority.BATCH;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(25);
      expect(goFor["totalSpent"]).toBe(100);
      expect(goFor["goForFunds"]).toBe(900);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  })

  it("if order is BATCH and no single provider has full quantity, then it splits the order across cheapest providers", () => {
    order.ingredient = IngredientName.SALAMI;
    order.requiredQuantity = 35;
    order.priority = OrderPriority.BATCH;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(35);
      expect(goFor["totalSpent"]).toBe(164);
      expect(goFor["goForFunds"]).toBe(836);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  })

  it("if no provider has the ingredient then the order is canceled", () => {
    order.ingredient = IngredientName.FISH;
    order.requiredQuantity = 20;
    order.priority = OrderPriority.BATCH;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(0);
      expect(goFor["totalSpent"]).toBe(0);
      expect(goFor["goForFunds"]).toBe(1000);
      expect(goFor["order"].status).toBe(OrderStatus.CANCELLED);
    });
  })

  it("if order is urgent and providers cannot fulfill the full quantity then order becomes partially paid", () => {
    order.ingredient = IngredientName.BREAD;
    order.requiredQuantity = 100;
    order.priority = OrderPriority.URGENT;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(50);
      expect(goFor["totalSpent"]).toBe(80);
      expect(goFor["goForFunds"]).toBe(920);
      expect(goFor["order"].status).toBe(OrderStatus.PARTIAL_PAID);
    });
  })

  it("if order is BATCH and providers cannot fulfill the full quantity then order becomes partially paid", () => {
    order.ingredient = IngredientName.BREAD;
    order.requiredQuantity = 100;
    order.priority = OrderPriority.BATCH;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(50);
      expect(goFor["totalSpent"]).toBe(80);
      expect(goFor["goForFunds"]).toBe(920);
      expect(goFor["order"].status).toBe(OrderStatus.PARTIAL_PAID);
    });
  })

  it("if goFor does not have enough money then it adds funds automatically and buys the order", () => {
    order.ingredient = IngredientName.BACON;
    order.requiredQuantity = 25;
    order.priority = OrderPriority.BATCH;
    goFor["goForFunds"] = 50;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      return goFor["buyOrder"]();
    }).then(() => {
      expect(goFor["boughtQuantity"]).toBe(25);
      expect(goFor["totalSpent"]).toBe(100);
      expect(goFor["goForFunds"]).toBe(50);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  })
});