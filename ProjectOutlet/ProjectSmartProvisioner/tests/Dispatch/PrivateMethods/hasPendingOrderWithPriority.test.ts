import { Dispatch } from "../../../src/Dispatch/Dispatch"
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { Order } from "../../../src/Order/OrderType";
import { mockOrder1, mockOrder2, mockOrder3 } from "../../shared";

describe("Dispatch -> hasPendingOrderWithPriority", () => {

  let dispatch: Dispatch;
  let ingredient: IngredientName;
  let priority: OrderPriority
  let order1: Order;
  let order2: Order;
  let order3: Order;

  beforeEach(() => {
    dispatch = new Dispatch();

    order1 = { ...mockOrder1 };
    order2 = { ...mockOrder2 };
    order3 = { ...mockOrder3 };

    dispatch["pendingOrders"].length = 0;
    dispatch["pendingOrders"].push(order1, order2, order3);
  })

  it("should find a pending order for the given ingredient and priority", () => {
    ingredient = IngredientName.CARROT;
    priority = OrderPriority.BATCH;
    order3.status = OrderStatus.PENDING;
    expect(dispatch["hasPendingOrderWithPriority"](ingredient, priority)).toBe(true);
  })

  it("should not find any pending order for the given ingredient", () => {
    ingredient = IngredientName.POTATO;
    priority = OrderPriority.URGENT;
    expect(dispatch["hasPendingOrderWithPriority"](ingredient, priority)).toBe(false);
  })

  it("should find a pending order for the given ingredient, but different priority", () => {
    ingredient = IngredientName.CARROT;
    priority = OrderPriority.URGENT;
    expect(dispatch["hasPendingOrderWithPriority"](ingredient, priority)).toBe(false);
  })

  it("should find a pending order for the given ingredient and priority, but the status is COMPLETE", () => {
    ingredient = IngredientName.CUCUMBER;
    priority = OrderPriority.URGENT;
    expect(dispatch["hasPendingOrderWithPriority"](ingredient, priority)).toBe(false);
  })

  it("should find a pending order for the given ingredient and priority, but the status is CANCELLED", () => {
    ingredient = IngredientName.CARROT;
    priority = OrderPriority.BATCH;
    expect(dispatch["hasPendingOrderWithPriority"](ingredient, priority)).toBe(false);
  });
})