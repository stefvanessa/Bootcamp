import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Order } from "../../../src/Order/OrderType";
import { Provider } from "../../../src/Provider/Provider";
import { getProviders } from "../../../src/config/provider.config";
import { makeAUCHAN, makeKAUFLAND, makeLIDL, mockOrder11, providerList1, providerList2 } from "../../shared"

jest.mock("../../../src/config/provider.config");
const mockGetProviders = getProviders as jest.MockedFunction<typeof getProviders>;
describe("GoFor -> sortProvidersByPrice()", () => {
  let goFor: GoFor;
  let orderQueue: OrderQueue;
  jest.mock("../../../src/config/provider.config", () => ({
    getProviders: jest.fn(),
  }));
  let LIDL: Provider;
  let KAUFLAND: Provider;
  let AUCHAN: Provider;
  let order: Order;
  let ingredients = getProviders();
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

  it("should sort providers by price ascending", () => {
    const input = [...providerList1]
    const result = goFor["sortProvidersByPrice"](input);
    expect(result[0]!.provider).toBe(input[2]?.provider);
    expect(result[1]!.provider).toBe(input[1]?.provider);
    expect(result[2]!.provider).toBe(input[0]?.provider);
  });

  it("should not mutate the original array", () => {
    const input = [...providerList2];
    const inputCopy = [...input];
    goFor["sortProvidersByPrice"](input);
    expect(input[0]!.provider).toBe(inputCopy[0]!.provider);
    expect(input[1]!.provider).toBe(inputCopy[1]!.provider);
  });
});