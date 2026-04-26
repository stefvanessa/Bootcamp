import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { OrderQueue } from "../../../src/Order/OrderQueue";

describe("GoFor -> checkIdle()", () => {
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

  it(" Result should be true if the goFor in the IDLE state", () => {
    goFor.setStatus(GoForState.IDLE)
    expect(goFor["checkIdle"]()).toBe(true);
  })

  it(" Result should be false if the goFor in the ACTIVE state", () => {
    goFor.setStatus(GoForState.ACTIVE)
    expect(goFor["checkIdle"]()).toBe(false);
  })
})