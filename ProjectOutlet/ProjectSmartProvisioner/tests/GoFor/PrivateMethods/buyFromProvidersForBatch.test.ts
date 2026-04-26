import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Order } from "../../../src/Order/OrderType";
import { Provider } from "../../../src/Provider/Provider";
import { getProviders } from "../../../src/config/provider.config";
import { makeLIDL, makeAUCHAN, makeKAUFLAND, mockOrder10 } from "../../shared";

jest.mock("../../../src/config/provider.config");
const mockGetProviders = getProviders as jest.MockedFunction<typeof getProviders>;
describe("GoFor -> buyFromProvidersForBatch()", () => {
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
    order = { ...mockOrder10 };
    goFor["order"] = order;
    goFor["goForFunds"] = 1000;
    goFor["boughtQuantity"] = 0;
    goFor["totalSpent"] = 0;

  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("if the first provider in the array has enough quantity, then buy all from that provider", () => {
    const input = [
      {
        provider: AUCHAN,
        ingredient: { name: IngredientName.BACON, price: 4, quantity: 30, stockLimit: 100 }
      },
      {
        provider: KAUFLAND,
        ingredient: { name: IngredientName.BACON, price: 9, quantity: 55, stockLimit: 100 }
      }
    ];
    return goFor["buyFromProvidersForBatch"](input).then(() => {
      expect(goFor["boughtQuantity"]).toBe(25);
      expect(goFor["totalSpent"]).toBe(100);
      expect(goFor["goForFunds"]).toBe(900);
    });
  });

  it("if the first provider does not have enough quantity, then buy the rest from the next provider", () => {
    order.ingredient = IngredientName.SALAMI;
    order.requiredQuantity = 35;
    goFor["order"] = order;
    const input = [
      {
        provider: LIDL,
        ingredient: { name: IngredientName.SALAMI, price: 4, quantity: 23, stockLimit: 100 }
      },
      {
        provider: AUCHAN,
        ingredient: { name: IngredientName.SALAMI, price: 6, quantity: 28, stockLimit: 100 }
      },
      {
        provider: KAUFLAND,
        ingredient: { name: IngredientName.SALAMI, price: 7, quantity: 43, stockLimit: 100 }
      }
    ];
    return goFor["buyFromProvidersForBatch"](input).then(() => {
      expect(goFor["boughtQuantity"]).toBe(35);
      expect(goFor["totalSpent"]).toBe(164);
      expect(goFor["goForFunds"]).toBe(836);
    });
  });

  it("if the order becomes fulfilled, then it stops and does not buy from the next provider", () => {
    const input = [
      {
        provider: AUCHAN,
        ingredient: { name: IngredientName.BACON, price: 4, quantity: 30, stockLimit: 100 }
      },
      {
        provider: KAUFLAND,
        ingredient: { name: IngredientName.BACON, price: 9, quantity: 55, stockLimit: 100 }
      },
      {
        provider: LIDL,
        ingredient: { name: IngredientName.BACON, price: 10, quantity: 25, stockLimit: 100 }
      }
    ];
    return goFor["buyFromProvidersForBatch"](input).then(() => {
      expect(goFor["boughtQuantity"]).toBe(25);
      expect(goFor["totalSpent"]).toBe(100);
      expect(goFor["goForFunds"]).toBe(900);
    });
  });

  it("if a provider no longer has the ingredient, then it skips that provider", () => {
    const baconAtAuchan = AUCHAN.ingredients.find(
      (ingredient) => ingredient.name === IngredientName.BACON
    );

    if (baconAtAuchan) {
      baconAtAuchan.quantity = 0;
    }

    const input = [
      {
        provider: AUCHAN,
        ingredient: { name: IngredientName.BACON, price: 4, quantity: 30, stockLimit: 100 }
      },
      {
        provider: KAUFLAND,
        ingredient: { name: IngredientName.BACON, price: 9, quantity: 55, stockLimit: 100 }
      }
    ];
    return goFor["buyFromProvidersForBatch"](input).then(() => {
      expect(goFor["boughtQuantity"]).toBe(25);
      expect(goFor["totalSpent"]).toBe(225);
      expect(goFor["goForFunds"]).toBe(775);
    });
  });

  it("if no provider can supply any quantity, then it buys nothing", () => {
    order.ingredient = IngredientName.FISH;
    order.requiredQuantity = 20;
    goFor["order"] = order;
    const input = [
      {
        provider: LIDL,
        ingredient: { name: IngredientName.FISH, price: 5, quantity: 0, stockLimit: 100 }
      },
      {
        provider: KAUFLAND,
        ingredient: { name: IngredientName.FISH, price: 6, quantity: 0, stockLimit: 100 }
      }
    ];
    return goFor["buyFromProvidersForBatch"](input).then(() => {
      expect(goFor["boughtQuantity"]).toBe(0);
      expect(goFor["totalSpent"]).toBe(0);
      expect(goFor["goForFunds"]).toBe(1000);
    });
  })

  it("if goFor does not have enough money, then it adds funds automatically and buys the order", () => {
    goFor["goForFunds"] = 50;
    const input = [
      {
        provider: AUCHAN,
        ingredient: { name: IngredientName.BACON, price: 4, quantity: 30, stockLimit: 100 }
      }
    ];
    return goFor["buyFromProvidersForBatch"](input).then(() => {
      expect(goFor["boughtQuantity"]).toBe(25);
      expect(goFor["totalSpent"]).toBe(100);
      expect(goFor["goForFunds"]).toBe(50);
    });
  });

  it("if the first provider supplies part of the quantity and the second provider completes it, then the total bought quantity should equal the order quantity", () => {
    order.ingredient = IngredientName.BREAD;
    order.requiredQuantity = 50;
    goFor["order"] = order;
    const input = [
      {
        provider: AUCHAN,
        ingredient: { name: IngredientName.BREAD, price: 1, quantity: 20, stockLimit: 100 }
      },
      {
        provider: KAUFLAND,
        ingredient: { name: IngredientName.BREAD, price: 2, quantity: 30, stockLimit: 100 }
      }
    ];
    return goFor["buyFromProvidersForBatch"](input).then(() => {
      expect(goFor["boughtQuantity"]).toBe(50);
      expect(goFor["totalSpent"]).toBe(80);
      expect(goFor["goForFunds"]).toBe(920);
    });
  });
});