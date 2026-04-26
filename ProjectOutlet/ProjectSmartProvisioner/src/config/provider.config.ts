import { Provider } from "../Provider/Provider"
import { ProviderNames } from "../Provider/ProviderEnums"
import { getHappyScenarioConfig } from "./providerIngredientsScenarios/happyScenario"
import { getLowQuantityScenarioConfig } from "./providerIngredientsScenarios/lowQuantityScenario";
import { getOneProviderIngredientConfig } from "./providerIngredientsScenarios/onlyOneProviderHasTheIngredient";
import { getQuantityZeroConfig } from "./providerIngredientsScenarios/quantity0Scenario";
//import { LidlIngredients,KauflandIngredients,AuchanIngredients, MegaImageIngredients, MetroIngredients,ProfiIngredients } from "./providerIngredientsScenarios/quantity0Scenario"
//import { LidlIngredients,KauflandIngredients,AuchanIngredients, MegaImageIngredients, MetroIngredients,ProfiIngredients } from "./providerIngredientsScenarios/lowQuantityScenario"
import { LidlIngredients, KauflandIngredients, AuchanIngredients, MegaImageIngredients, MetroIngredients, ProfiIngredients } from "./providerIngredientsScenarios/onlyOneProviderHasTheIngredient"


enum Scenario {
    HAPPY_SCENARIO = "happy_scenario",
    LOW_QUANTITY = "low_quantity",
    ONE_PROVIDER_HAS_INGREDIENT = "one_provider_has_ingredient",
    QUANTITY_ZERO = "quantity_zero"
}

let allProviders;
const scenario = process.argv[3]; //will be 3
if (!scenario && require.main === module) {
    console.error("Please choose a valid scenario!!");
    process.exit(1);
} else {
    switch (scenario) {
        case Scenario.HAPPY_SCENARIO: {
            allProviders = getHappyScenarioConfig();
            break;
        }
        case Scenario.LOW_QUANTITY: {
            allProviders = getLowQuantityScenarioConfig();
            break;
        }
        case Scenario.ONE_PROVIDER_HAS_INGREDIENT: {
            allProviders = getOneProviderIngredientConfig();
            break;
        }
        case Scenario.QUANTITY_ZERO: {
            allProviders = getQuantityZeroConfig();
            break;
        }
        default: {
            allProviders = getHappyScenarioConfig();
            break;
        }
    }
}

const LIDL = new Provider(ProviderNames.LIDL, allProviders!.LidlIngredients, 8000);
const KAUFLAND = new Provider(ProviderNames.KAUFLAND, allProviders!.KauflandIngredients, 9000);
const AUCHAN = new Provider(ProviderNames.AUCHAN, allProviders!.AuchanIngredients, 6000);
const MEGAIMAGE = new Provider(ProviderNames.MEGAIMAGE, allProviders!.MegaImageIngredients, 7000);
const METRO = new Provider(ProviderNames.METRO, allProviders!.MetroIngredients, 12000);
const PROFI = new Provider(ProviderNames.PROFI, allProviders!.ProfiIngredients, 6500);


const providers: Provider[] = [];
providers.push(LIDL);
providers.push(KAUFLAND);
providers.push(AUCHAN);
providers.push(MEGAIMAGE);
providers.push(METRO);
providers.push(PROFI);

export function getProviders() {
    return providers;
}