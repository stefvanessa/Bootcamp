import { IngredientName } from "../../Ingredient/IngredientEnums"
import { ProviderIngredient } from "../../Ingredient/IngredientTypes"
import { logConfig } from "../../shared/logger"
import { ConfigMessages } from "../messagesConfig"

export const LidlIngredients: ProviderIngredient[] = [
    { name: IngredientName.BACON, price: 9, quantity: 5, stockLimit: 300 },
    { name: IngredientName.CHICKEN, price: 8, quantity: 0, stockLimit: 320 },
    { name: IngredientName.BREAD, price: 2, quantity: 0, stockLimit: 350 },
    { name: IngredientName.MILK, price: 4, quantity: 0, stockLimit: 320 },
    { name: IngredientName.TOMATO, price: 3, quantity: 0, stockLimit: 300 },
    { name: IngredientName.GARLIC, price: 2, quantity: 0, stockLimit: 400 },
    { name: IngredientName.SALAMI, price: 6, quantity: 14, stockLimit: 260 },
    { name: IngredientName.CABBAGE, price: 5, quantity: 0, stockLimit: 260 },
    { name: IngredientName.CHEESE, price: 6, quantity: 0, stockLimit: 240 },
    { name: IngredientName.BEEF, price: 13, quantity: 0, stockLimit: 260 },
    { name: IngredientName.MOZZARELlA, price: 4, quantity: 7, stockLimit: 260 },
    { name: IngredientName.TURKEY, price: 11, quantity: 0, stockLimit: 240 },
    { name: IngredientName.ONION, price: 2, quantity: 0, stockLimit: 400 },
    { name: IngredientName.POTATO, price: 3, quantity: 0, stockLimit: 420 },
    { name: IngredientName.POTATO, price: 3, quantity: 0, stockLimit: 420 },
]

export const KauflandIngredients: ProviderIngredient[] = [
    { name: IngredientName.BACON, price: 10, quantity: 0, stockLimit: 320 },
    { name: IngredientName.CHICKEN, price: 9, quantity: 8, stockLimit: 350 },
    { name: IngredientName.BREAD, price: 3, quantity: 0, stockLimit: 360 },
    { name: IngredientName.MILK, price: 5, quantity: 0, stockLimit: 310 },
    { name: IngredientName.TOMATO, price: 2, quantity: 0, stockLimit: 340 },
    { name: IngredientName.GARLIC, price: 2, quantity: 0, stockLimit: 420 },
    { name: IngredientName.SALAMI, price: 7, quantity: 0, stockLimit: 250 },
    { name: IngredientName.BEEF, price: 14, quantity: 0, stockLimit: 270 },
    { name: IngredientName.MOZZARELlA, price: 4, quantity: 0, stockLimit: 260 },
    { name: IngredientName.CHEESE, price: 5, quantity: 0, stockLimit: 300 },
    { name: IngredientName.ONION, price: 2, quantity: 0, stockLimit: 400 },
    { name: IngredientName.POTATO, price: 3, quantity: 0, stockLimit: 420 },
    { name: IngredientName.SAUSAGE, price: 6, quantity: 1, stockLimit: 320 },
    { name: IngredientName.CABBAGE, price: 4, quantity: 4, stockLimit: 280 },
    { name: IngredientName.BELL_PEPPER, price: 3, quantity: 1, stockLimit: 300 },
    { name: IngredientName.RIBS, price: 8, quantity: 1, stockLimit: 300 },
    { name: IngredientName.CARROT, price: 2, quantity: 1, stockLimit: 300 },
    { name: IngredientName.HAM, price: 4, quantity: 1, stockLimit: 300 },
]

export const AuchanIngredients: ProviderIngredient[] = [
    { name: IngredientName.BACON, price: 8, quantity: 0, stockLimit: 300 },
    { name: IngredientName.CHICKEN, price: 9, quantity: 0, stockLimit: 330 },
    { name: IngredientName.BREAD, price: 3, quantity: 5, stockLimit: 340 },
    { name: IngredientName.MILK, price: 5, quantity: 4, stockLimit: 360 },
    { name: IngredientName.TOMATO, price: 3, quantity: 0, stockLimit: 320 },
    { name: IngredientName.GARLIC, price: 2, quantity: 0, stockLimit: 420 },
    { name: IngredientName.SALAMI, price: 5, quantity: 0, stockLimit: 280 },
    { name: IngredientName.TURKEY, price: 11, quantity: 17, stockLimit: 250 },
    { name: IngredientName.CHEESE, price: 4, quantity: 6, stockLimit: 300 },
    { name: IngredientName.BEEF, price: 12, quantity: 0, stockLimit: 320 },
    { name: IngredientName.ONION, price: 2, quantity: 0, stockLimit: 420 },
    { name: IngredientName.POTATO, price: 3, quantity: 0, stockLimit: 450 },
    { name: IngredientName.MUSHROOM, price: 6, quantity: 0, stockLimit: 260 }
]

export const MegaImageIngredients: ProviderIngredient[] = [
    { name: IngredientName.BACON, price: 11, quantity: 0, stockLimit: 280 },
    { name: IngredientName.CHICKEN, price: 10, quantity: 0, stockLimit: 300 },
    { name: IngredientName.BREAD, price: 3, quantity: 0, stockLimit: 320 },
    { name: IngredientName.MILK, price: 4, quantity: 6, stockLimit: 320 },
    { name: IngredientName.TOMATO, price: 3, quantity: 0, stockLimit: 300 },
    { name: IngredientName.GARLIC, price: 2, quantity: 0, stockLimit: 350 },
    { name: IngredientName.SALAMI, price: 7, quantity: 0, stockLimit: 260 },
    { name: IngredientName.MOZZARELlA, price: 5, quantity: 0, stockLimit: 260 },
    { name: IngredientName.CHEESE, price: 6, quantity: 0, stockLimit: 250 },
    { name: IngredientName.TURKEY, price: 12, quantity: 0, stockLimit: 240 },
    { name: IngredientName.ONION, price: 2, quantity: 19, stockLimit: 380 },
    { name: IngredientName.POTATO, price: 3, quantity: 0, stockLimit: 400 },
    { name: IngredientName.MUSHROOM, price: 7, quantity: 0, stockLimit: 240 }
]

export const MetroIngredients: ProviderIngredient[] = [
    { name: IngredientName.BACON, price: 11, quantity: 0, stockLimit: 450 },
    { name: IngredientName.CHICKEN, price: 8, quantity: 0, stockLimit: 520 },
    { name: IngredientName.BREAD, price: 2, quantity: 0, stockLimit: 500 },
    { name: IngredientName.MILK, price: 4, quantity: 0, stockLimit: 450 },
    { name: IngredientName.TOMATO, price: 2, quantity: 9, stockLimit: 450 },
    { name: IngredientName.GARLIC, price: 2, quantity: 0, stockLimit: 550 },
    { name: IngredientName.SALAMI, price: 4, quantity: 0, stockLimit: 400 },
    { name: IngredientName.BEEF, price: 13, quantity: 9, stockLimit: 420 },
    { name: IngredientName.CHEESE, price: 5, quantity: 0, stockLimit: 400 },
    { name: IngredientName.MOZZARELlA, price: 3, quantity: 0, stockLimit: 380 },
    { name: IngredientName.ONION, price: 2, quantity: 0, stockLimit: 500 },
    { name: IngredientName.POTATO, price: 3, quantity: 0, stockLimit: 520 },
    { name: IngredientName.MUSHROOM, price: 6, quantity: 8, stockLimit: 350 }
]

export const ProfiIngredients: ProviderIngredient[] = [
    { name: IngredientName.BACON, price: 10, quantity: 0, stockLimit: 260 },
    { name: IngredientName.CHICKEN, price: 9, quantity: 0, stockLimit: 300 },
    { name: IngredientName.BREAD, price: 2, quantity: 0, stockLimit: 320 },
    { name: IngredientName.MILK, price: 3, quantity: 0, stockLimit: 330 },
    { name: IngredientName.TOMATO, price: 2, quantity: 0, stockLimit: 300 },
    { name: IngredientName.GARLIC, price: 2, quantity: 10, stockLimit: 360 },
    { name: IngredientName.SALAMI, price: 7, quantity: 0, stockLimit: 250 },
    { name: IngredientName.CABBAGE, price: 4, quantity: 0, stockLimit: 280 },
    { name: IngredientName.CHEESE, price: 5, quantity: 0, stockLimit: 260 },
    { name: IngredientName.ONION, price: 2, quantity: 0, stockLimit: 360 },
    { name: IngredientName.POTATO, price: 3, quantity: 0, stockLimit: 380 },
    { name: IngredientName.MUSHROOM, price: 6, quantity: 0, stockLimit: 240 }
]

export function getOneProviderIngredientConfig() {
    //logConfig(ConfigMessages.providerConfig.oneProviderHasIngredientScenario);
    const allProviders = {
        LidlIngredients,
        KauflandIngredients,
        AuchanIngredients,
        MegaImageIngredients,
        MetroIngredients,
        ProfiIngredients,
    }
    return allProviders;
}