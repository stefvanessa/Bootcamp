import { ProviderMessages } from "../../../src/config/messagesConfig";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> refillIngredientAmount()", () => {
  let provider: Provider;
  let baconIngredient: ProviderIngredient;
  let salamiIngredient: ProviderIngredient;
  beforeEach(() => {
    ordersFromProviders.length = 0;
    baconIngredient = { ...mockBacon };
    salamiIngredient = { ...mockSalami };
    provider = new Provider(
      ProviderNames.LIDL,
      [baconIngredient, salamiIngredient],
      1000
    );
  });
  it("should refill ingredient stock when percentage is below 20%", () => {
    baconIngredient.quantity = 10; // 10% from stockLimit 100
    return provider["refillIngredientAmount"](IngredientName.BACON).then((result) => {
      expect(result).toBe(ProviderMessages.stockRefilled);
      expect(baconIngredient.quantity).toBe(100);
    });
  });
  it("should not refill ingredient stock when percentage is 20% or more", () => {
    baconIngredient.quantity = 20; // exact 20%
    return provider["refillIngredientAmount"](IngredientName.BACON).then((result) => {
      expect(result).toBe(ProviderMessages.noNeedToRefillStock);
      expect(baconIngredient.quantity).toBe(20);
    });
  });
});