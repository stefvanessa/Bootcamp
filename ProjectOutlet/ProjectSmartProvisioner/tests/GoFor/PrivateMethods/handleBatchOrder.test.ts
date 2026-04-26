import { getProviders } from "../../../src/config/provider.config";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Provider } from "../../../src/Provider/Provider";
import { makeAUCHAN, makeKAUFLAND, makeLIDL, mockOrder15, mockOrder16, mockOrder17 } from "../../shared"

jest.mock("../../../src/config/provider.config");
const mockGetProviders = getProviders as jest.MockedFunction<typeof getProviders>;
describe("GoFor -> handleBatchOrder()", () => {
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
  });

  it("should set order status to CANCELLED if no provider has the ingredient", () => {
    goFor["order"] = { ...mockOrder17 };
    return goFor["handleBatchOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(0);
      expect(goFor["order"].status).toBe(OrderStatus.CANCELLED);
    });
  });

  it("should set order status to PAID when full quantity is bought", () => {
    goFor["order"] = { ...mockOrder15 };
    return goFor["handleBatchOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(40);
      expect(goFor["order"].status).toBe(OrderStatus.PAID);
    });
  });

  it("should set order status to PARTIAL_PAID when stock is insufficient", () => {
    goFor["order"] = { ...mockOrder16 };
    return goFor["handleBatchOrder"]().then(() => {
      expect(goFor["boughtQuantity"]).toBe(50);
      expect(goFor["order"].status).toBe(OrderStatus.PARTIAL_PAID);
    });
  });
});