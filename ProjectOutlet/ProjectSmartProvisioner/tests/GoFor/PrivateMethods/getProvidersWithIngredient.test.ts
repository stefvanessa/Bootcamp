import { getProviders } from "../../../src/config/provider.config";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Order } from "../../../src/Order/OrderType";
import { Provider } from "../../../src/Provider/Provider";
import { makeAUCHAN, makeKAUFLAND, makeLIDL, mockOrder14 } from "../../shared"

jest.mock("../../../src/config/provider.config");
const mockGetProviders = getProviders as jest.MockedFunction<typeof getProviders>;
describe("GoFor -> getProvidersWithIngredient()", () => {
  let goFor: GoFor;
  let orderQueue: OrderQueue;
  let LIDL: Provider;
  let KAUFLAND: Provider;
  let AUCHAN: Provider;
  let order: Order;
  jest.mock("../../../src/config/provider.config", () => ({
    getProviders: jest.fn(),
  }));

  beforeEach(() => {
    LIDL = makeLIDL();
    KAUFLAND = makeKAUFLAND();
    AUCHAN = makeAUCHAN();
    mockGetProviders.mockReturnValue([LIDL, KAUFLAND, AUCHAN]);
    order = { ...mockOrder14 };
    jest.spyOn(global, "setTimeout").mockImplementation((fn: any) => {
      fn();
      return 0 as any;
    })
    goFor = new GoFor();
    goFor["status"] = GoForState.ACTIVE;
    orderQueue = OrderQueue.getInstance();
    orderQueue.queue = [];
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("the result should be only providers that have the ordered ingredient with quantity bigger then 0", () => {
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      const result = goFor["getProvidersWithIngredient"]();
      expect(result).toHaveLength(1);
      expect(result[0]!.provider).toBe(LIDL);
      expect(result[0]!.ingredient.name).toBe(IngredientName.LETTUCE);
    });
  })

  it("should return multiple providers if they all have the ordered ingredient", () => {
    order.ingredient = IngredientName.BACON
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      const result = goFor["getProvidersWithIngredient"]();
      expect(result).toHaveLength(3);
      expect(result[0]?.provider).toBe(LIDL);
      expect(result[1]?.provider).toBe(KAUFLAND)
      expect(result[2]?.provider).toBe(AUCHAN);
    });
  })

  it("should exclude providers that have the ingredient but with quantity  0", () => {
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      const result = goFor["getProvidersWithIngredient"]();
      expect(result).toHaveLength(1);
      expect(result[0]!.provider).toBe(LIDL);
      expect(result[0]!.ingredient.name).toBe(IngredientName.LETTUCE);
    });
  })

  it("should return an empty array if no provider has the ingredient", () => {
    order.ingredient = IngredientName.FISH;
    orderQueue.enqueue(order);
    return goFor["getOrder"]().then(() => {
      const result = goFor["getProvidersWithIngredient"]();
      expect(result).toHaveLength(0);
    });
  })
})