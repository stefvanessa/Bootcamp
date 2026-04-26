import { Dispatch } from "../../../src/Dispatch/Dispatch"
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { Order } from "../../../src/Order/OrderType";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { mockOrder5, mockOrder6, mockOrder7, mockOrder8 } from "../../shared";

describe("Dispatch -> getPendingQuantity", () => {

  let dispatch: Dispatch;
  let ingredient1: IngredientName;
  let ingredient2: IngredientName;
  let ingredient3: IngredientName;
  let order1: Order;
  let order2: Order;
  let order3: Order;
  let order4: Order;

  beforeEach(() => {
    dispatch = new Dispatch();
    ingredient1 = IngredientName.TOMATO;
    ingredient2 = IngredientName.CUCUMBER;
    ingredient3 = IngredientName.CABBAGE;

    order1 = { ...mockOrder5 }
    order2 = { ...mockOrder6 }
    order3 = { ...mockOrder7 }
    order4 = { ...mockOrder8 }

    dispatch["pendingOrders"].push(order1, order2, order3, order4);
  })

  it("should get 80 tomato units", () => {
    expect(dispatch["getPendingQuantity"](ingredient1)).toBe(80);
  })

  it("should get 50 cucumber units", () => {
    expect(dispatch["getPendingQuantity"](ingredient2)).toBe(50);
  })

  it("should get 0 carrot units", () => {
    expect(dispatch["getPendingQuantity"](IngredientName.CARROT)).toBe(0);
  })

  it("should not take CANCELLED orders into consideration", () => {
    expect(dispatch["getPendingQuantity"](ingredient3)).toBe(0);
  })

  it("should not take COMPLETE orders into consideration", () => {
    order4.status = OrderStatus.COMPLETED
    expect(dispatch["getPendingQuantity"](ingredient3)).toBe(0);
  })
})