import { ErrorMessages } from "../../../src/config/messagesConfig";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> findIngredientByName()", () => {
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
  })
  it("should return the searched ingredient if it exists", () => {
    const result = provider["findIngredientByName"](IngredientName.BACON);
    expect(result).toBe(baconIngredient);
    expect(result.name).toBe(IngredientName.BACON);
    expect(result.quantity).toBe(50);
  });
  it("should throw an error if ingredient does not exist", () => {
    provider = new Provider(ProviderNames.LIDL, [salamiIngredient], 1000);
    expect(() =>
      provider["findIngredientByName"](IngredientName.BACON)
    ).toThrow(ErrorMessages.ingredientNotFound);
  });
})