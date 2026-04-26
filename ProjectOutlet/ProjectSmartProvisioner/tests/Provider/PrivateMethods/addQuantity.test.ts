import { ErrorMessages, ProviderMessages } from "../../../src/config/messagesConfig";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockOrder10, mockSalami } from "../../shared";

describe("Provider -> addQuantity()", () => {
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
  it("should add extra quantity to the ingredient", () => {
    const result = provider["addQuantity"](baconIngredient, 25);
    expect(result).toBe(ProviderMessages.addedQuantity);
    expect(baconIngredient.quantity).toBe(75);
  });

  it("should not add negative quantity to provider's ingredient stock", () => {
    expect(() =>
      provider["addQuantity"](baconIngredient, -10)
    ).toThrow(ErrorMessages.invalidAmount);
  });
});