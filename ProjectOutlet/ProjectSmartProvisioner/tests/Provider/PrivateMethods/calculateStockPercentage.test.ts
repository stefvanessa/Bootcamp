import { ErrorMessages } from "../../../src/config/messagesConfig";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> calculateStockPercentage()", () => {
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
  it("should calculate the stock percentage", () => {
    const result = provider["calculateStockPercentage"](IngredientName.BACON);
    expect(result).toBe(50);
  });
  it("should throw an error if percentage becomes negative", () => {
    baconIngredient.quantity = -10;
    expect(() =>
      provider["calculateStockPercentage"](IngredientName.BACON)
    ).toThrow(ErrorMessages.invalidPercentage);
  });
});