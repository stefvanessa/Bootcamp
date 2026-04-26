import { randomUUID } from "crypto";
import { GoFor } from "../../../src/GoFor/GoFor";
import { GoForState } from "../../../src/GoFor/GoForState";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { OrderQueue } from "../../../src/Order/OrderQueue";
import { Order } from "../../../src/Order/OrderType";
// import { urgentOrder1 } from "../../OrderQueue.test";

const urgentOrder1: Order = {
  id: randomUUID(),
  ingredient: IngredientName.CHEESE,
  requiredQuantity: 30,
  priority: OrderPriority.URGENT,
  status: OrderStatus.PROCESSING,

}

describe("GoFor -> checkDefaultOrder()", () => {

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

  it(" Result should be true if the goFor was assigned with the defaultOrder", () => {
    expect(goFor["checkDefaultOrder"]()).toBe(true);
  })

  it(" Result should be false if the goFor was assigned an order different from defaultOrder", () => {
    orderQueue.enqueue(urgentOrder1);
    return goFor["getOrder"]().then(() => {
      expect(goFor["checkDefaultOrder"]()).toBe(false);
    });
  })
})