import { randomUUID } from "crypto";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../../../src/Order/Enums/OrderStatusEnum";
import { Order } from "../../../src/Order/OrderType";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> handlePayment()", () => {
  let provider: Provider;
  let baconIngredient: ProviderIngredient;
  let salamiIngredient: ProviderIngredient;
  let order: Order;
  beforeEach(() => {
    ordersFromProviders.length = 0;
    baconIngredient = { ...mockBacon };
    salamiIngredient = { ...mockSalami };
    provider = new Provider(
      ProviderNames.LIDL,
      [baconIngredient, salamiIngredient],
      1000
    );
    order = {
      id: randomUUID(),
      ingredient: IngredientName.BACON,
      requiredQuantity: 20,
      priority: OrderPriority.URGENT,
      status: OrderStatus.PENDING,
    };
  });
  it("should handle the payment received from the goFor", () => {
    return provider.handlePayment(order, 20, 200, true).then(() => {
      expect(baconIngredient.quantity).toBe(30);
      expect(provider["funds"]).toBe(1200);
      expect(ordersFromProviders).toHaveLength(1);
      expect(ordersFromProviders[0]).toEqual({
        order: order,
        sentQuantity: 20,
        isFinalOrder: true,
      });
    });
  });
  it("should refill the ingredient when stock goes below 20% after payment", () => {
    baconIngredient.quantity = 25;
    return provider.handlePayment(order, 10, 100, false).then(() => {
      expect(provider["funds"]).toBe(1100);
      expect(ordersFromProviders).toHaveLength(1);
      expect(baconIngredient.quantity).toBe(100);
    });
  });

});