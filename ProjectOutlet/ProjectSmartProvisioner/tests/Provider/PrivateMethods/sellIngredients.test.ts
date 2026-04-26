import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> sellIngredients()", () => {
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
  it("should reduce the stock of the sold ingredient", () => {
    return provider["sellIngredients"](IngredientName.BACON, 15, 150).then((result) => {
      expect(result).toBe("The ingredient was sold");
      expect(baconIngredient.quantity).toBe(35)
    });
  });
  it("should increase provider funds", () => {
    return provider["sellIngredients"](IngredientName.BACON, 15, 150).then((result) => {
      expect(result).toBe("The ingredient was sold");
      expect(provider["funds"]).toBe(1150)
    });
  });

});