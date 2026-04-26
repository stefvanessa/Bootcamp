import { ProviderMessages } from "../../../src/config/messagesConfig";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> reduceIngredientStock()", () => {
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
  it("should reduce the stock of the chosen ingredient", () => {
    const result = provider["reduceIngredientStock"](IngredientName.BACON, 20);
    const indexofBacon = provider.ingredients.indexOf(provider["findIngredientByName"](IngredientName.BACON));
    expect(result).toBe(ProviderMessages.ingredientStockReduced);
    expect(provider.getIngredient()[indexofBacon]!.quantity).toBe(30);
  });
  it("should reduce only the requested ingredient stock", () => {
    provider["reduceIngredientStock"](IngredientName.BACON, 10);
    const indexofBacon = provider.ingredients.indexOf(provider["findIngredientByName"](IngredientName.BACON));
    expect(provider.getIngredient()[indexofBacon]!.quantity).toBe(40);
    expect(provider.getIngredient()[1]!.quantity).toBe(30);
  });
});