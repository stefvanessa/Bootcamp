import { Provider } from "./Provider";
import { ProviderIngredient } from "../Ingredient/IngredientTypes";

export type ProviderWithIngredient = {
        provider: Provider,
        ingredient: ProviderIngredient,

    }