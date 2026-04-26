import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Order } from "../../../src/Order/OrderType";
import { mockOrder12, mockOrder13 } from "../../shared";
// import { urgentOrder1, urgentOrder2 } from "../../OrderQueue.test";

const urgentOrder1: Order = { ...mockOrder12 }
const urgentOrder2: Order = { ...mockOrder13 }
describe("GoFor -> checkOrderQueue()", () => {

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

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it(" Result should be true if The orderQueue has orders", () => {
    orderQueue.enqueue(urgentOrder1);
    orderQueue.enqueue(urgentOrder2);
    expect(goFor["checkOrderQueue"]()).toEqual(true);
  })

  it("Result should be false if The orderQueue doesn't have orders", () => {
    expect(goFor["checkOrderQueue"]()).toEqual(false);
  })
})