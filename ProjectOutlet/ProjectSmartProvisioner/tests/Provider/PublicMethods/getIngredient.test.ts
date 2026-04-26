import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> getIngredient()", () => {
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
  it("should return the provider ingredients array", () => {
    const result = provider.getIngredient();
    expect(result).toEqual([baconIngredient, salamiIngredient]);
  });
});