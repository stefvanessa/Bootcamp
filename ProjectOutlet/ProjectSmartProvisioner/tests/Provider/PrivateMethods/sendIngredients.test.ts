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

describe("Provider -> sendIngredients()", () => {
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
  it("should send a providerOrder into ordersFromProviders", () => {
    return provider["sendIngredients"](order, 20, true).then((result) => {
      const last = ordersFromProviders[ordersFromProviders.length - 1];
      expect(last!.order).toBe(order);
      expect(last!.sentQuantity).toBe(20);
      expect(last!.isFinalOrder).toBe(true)
    });
  });

});