import { ProviderMessages } from "../../../src/config/messagesConfig";
import { ProviderIngredient } from "../../../src/Ingredient/IngredientTypes";
import { Provider } from "../../../src/Provider/Provider";
import { ProviderNames } from "../../../src/Provider/ProviderEnums";
import { ordersFromProviders } from "../../../src/shared/intermediateObjects";
import { mockBacon, mockSalami } from "../../shared";

describe("Provider -> receiveFunds()", () => {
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
  it("should return paymentReceived", () => {
    provider["funds"] = 1000;
    provider["receiveFunds"](200)
    expect(provider["receiveFunds"](200)).toBe(ProviderMessages.paymentReceived);

  })

  it("should increase provider funds ", () => {
    provider["funds"] = 1000;
    provider["receiveFunds"](200);
    expect(provider["funds"]).toBe(1200);
  });
});