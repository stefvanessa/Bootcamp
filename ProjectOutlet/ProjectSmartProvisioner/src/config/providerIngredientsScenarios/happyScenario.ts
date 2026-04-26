import { IngredientName } from "../../Ingredient/IngredientEnums"
import { ProviderIngredient } from "../../Ingredient/IngredientTypes"
import { logConfig } from "../../shared/logger"
import { ConfigMessages } from "../messagesConfig"

const LidlIngredientsMap: Partial<Record<IngredientName, ProviderIngredient>> = {
    [IngredientName.BACON]: { name: IngredientName.BACON, price: 9, quantity: 140, stockLimit: 300 },
    [IngredientName.CHICKEN]: { name: IngredientName.CHICKEN, price: 8, quantity: 3, stockLimit: 320 },
    [IngredientName.BREAD]: { name: IngredientName.BREAD, price: 2, quantity: 200, stockLimit: 350 },
    [IngredientName.MILK]: { name: IngredientName.MILK, price: 4, quantity: 180, stockLimit: 320 },
    [IngredientName.TOMATO]: { name: IngredientName.TOMATO, price: 3, quantity: 160, stockLimit: 300 },
    [IngredientName.GARLIC]: { name: IngredientName.GARLIC, price: 2, quantity: 220, stockLimit: 400 },
    [IngredientName.SALAMI]: { name: IngredientName.SALAMI, price: 6, quantity: 150, stockLimit: 260 },
    [IngredientName.CABBAGE]: { name: IngredientName.CABBAGE, price: 5, quantity: 130, stockLimit: 260 },
    [IngredientName.CHEESE]: { name: IngredientName.CHEESE, price: 6, quantity: 125, stockLimit: 240 },
    [IngredientName.BEEF]: { name: IngredientName.BEEF, price: 13, quantity: 135, stockLimit: 260 },
    [IngredientName.MOZZARELlA]: { name: IngredientName.MOZZARELlA, price: 4, quantity: 140, stockLimit: 260 },
    [IngredientName.TURKEY]: { name: IngredientName.TURKEY, price: 11, quantity: 120, stockLimit: 240 },
    [IngredientName.ONION]: { name: IngredientName.ONION, price: 2, quantity: 210, stockLimit: 400 },
    [IngredientName.POTATO]: { name: IngredientName.POTATO, price: 3, quantity: 230, stockLimit: 420 },
}
export const LidlIngredients = Object.values(LidlIngredientsMap)

const KauflandIngredientsMap: Partial<Record<IngredientName, ProviderIngredient>> = {
    [IngredientName.BACON]: { name: IngredientName.BACON, price: 10, quantity: 150, stockLimit: 320 },
    [IngredientName.CHICKEN]: { name: IngredientName.CHICKEN, price: 9, quantity: 0, stockLimit: 350 },
    [IngredientName.BREAD]: { name: IngredientName.BREAD, price: 3, quantity: 210, stockLimit: 360 },
    [IngredientName.MILK]: { name: IngredientName.MILK, price: 5, quantity: 170, stockLimit: 310 },
    [IngredientName.TOMATO]: { name: IngredientName.TOMATO, price: 2, quantity: 190, stockLimit: 340 },
    [IngredientName.GARLIC]: { name: IngredientName.GARLIC, price: 2, quantity: 230, stockLimit: 420 },
    [IngredientName.SALAMI]: { name: IngredientName.SALAMI, price: 7, quantity: 145, stockLimit: 250 },
    [IngredientName.BEEF]: { name: IngredientName.BEEF, price: 14, quantity: 135, stockLimit: 270 },
    [IngredientName.MOZZARELlA]: { name: IngredientName.MOZZARELlA, price: 4, quantity: 140, stockLimit: 260 },
    [IngredientName.CHEESE]: { name: IngredientName.CHEESE, price: 5, quantity: 145, stockLimit: 300 },
    [IngredientName.ONION]: { name: IngredientName.ONION, price: 2, quantity: 220, stockLimit: 400 },
    [IngredientName.POTATO]: { name: IngredientName.POTATO, price: 3, quantity: 240, stockLimit: 420 },
    [IngredientName.SAUSAGE]: { name: IngredientName.SAUSAGE, price: 6, quantity: 170, stockLimit: 320 },
    [IngredientName.CABBAGE]: { name: IngredientName.CABBAGE, price: 4, quantity: 150, stockLimit: 280 },
    [IngredientName.BELL_PEPPER]: { name: IngredientName.BELL_PEPPER, price: 3, quantity: 160, stockLimit: 300 },
    [IngredientName.RIBS]: { name: IngredientName.RIBS, price: 8, quantity: 60, stockLimit: 300 },
    [IngredientName.CARROT]: { name: IngredientName.CARROT, price: 2, quantity: 60, stockLimit: 300 },
    [IngredientName.HAM]: { name: IngredientName.HAM, price: 4, quantity: 70, stockLimit: 300 },
}
export const KauflandIngredients = Object.values(KauflandIngredientsMap)

const AuchanIngredientsMap: Partial<Record<IngredientName, ProviderIngredient>> = {
    [IngredientName.BACON]: { name: IngredientName.BACON, price: 8, quantity: 145, stockLimit: 300 },
    [IngredientName.CHICKEN]: { name: IngredientName.CHICKEN, price: 9, quantity: 0, stockLimit: 330 },
    [IngredientName.BREAD]: { name: IngredientName.BREAD, price: 3, quantity: 190, stockLimit: 340 },
    [IngredientName.MILK]: { name: IngredientName.MILK, price: 5, quantity: 200, stockLimit: 360 },
    [IngredientName.TOMATO]: { name: IngredientName.TOMATO, price: 3, quantity: 170, stockLimit: 320 },
    [IngredientName.GARLIC]: { name: IngredientName.GARLIC, price: 2, quantity: 240, stockLimit: 420 },
    [IngredientName.SALAMI]: { name: IngredientName.SALAMI, price: 5, quantity: 155, stockLimit: 280 },
    [IngredientName.TURKEY]: { name: IngredientName.TURKEY, price: 11, quantity: 130, stockLimit: 250 },
    [IngredientName.CHEESE]: { name: IngredientName.CHEESE, price: 4, quantity: 150, stockLimit: 300 },
    [IngredientName.BEEF]: { name: IngredientName.BEEF, price: 12, quantity: 160, stockLimit: 320 },
    [IngredientName.ONION]: { name: IngredientName.ONION, price: 2, quantity: 230, stockLimit: 420 },
    [IngredientName.POTATO]: { name: IngredientName.POTATO, price: 3, quantity: 250, stockLimit: 450 },
    [IngredientName.MUSHROOM]: { name: IngredientName.MUSHROOM, price: 6, quantity: 140, stockLimit: 260 },
}
export const AuchanIngredients = Object.values(AuchanIngredientsMap)

const MegaImageIngredientsMap: Partial<Record<IngredientName, ProviderIngredient>> = {
    [IngredientName.BACON]: { name: IngredientName.BACON, price: 11, quantity: 130, stockLimit: 280 },
    [IngredientName.CHICKEN]: { name: IngredientName.CHICKEN, price: 10, quantity: 0, stockLimit: 300 },
    [IngredientName.BREAD]: { name: IngredientName.BREAD, price: 3, quantity: 180, stockLimit: 320 },
    [IngredientName.MILK]: { name: IngredientName.MILK, price: 4, quantity: 170, stockLimit: 320 },
    [IngredientName.TOMATO]: { name: IngredientName.TOMATO, price: 3, quantity: 160, stockLimit: 300 },
    [IngredientName.GARLIC]: { name: IngredientName.GARLIC, price: 2, quantity: 200, stockLimit: 350 },
    [IngredientName.SALAMI]: { name: IngredientName.SALAMI, price: 7, quantity: 140, stockLimit: 260 },
    [IngredientName.MOZZARELlA]: { name: IngredientName.MOZZARELlA, price: 5, quantity: 135, stockLimit: 260 },
    [IngredientName.CHEESE]: { name: IngredientName.CHEESE, price: 6, quantity: 130, stockLimit: 250 },
    [IngredientName.TURKEY]: { name: IngredientName.TURKEY, price: 12, quantity: 120, stockLimit: 240 },
    [IngredientName.ONION]: { name: IngredientName.ONION, price: 2, quantity: 210, stockLimit: 380 },
    [IngredientName.POTATO]: { name: IngredientName.POTATO, price: 3, quantity: 220, stockLimit: 400 },
    [IngredientName.MUSHROOM]: { name: IngredientName.MUSHROOM, price: 7, quantity: 130, stockLimit: 240 },
}
export const MegaImageIngredients = Object.values(MegaImageIngredientsMap)

const MetroIngredientsMap: Partial<Record<IngredientName, ProviderIngredient>> = {
    [IngredientName.BACON]: { name: IngredientName.BACON, price: 11, quantity: 220, stockLimit: 450 },
    [IngredientName.CHICKEN]: { name: IngredientName.CHICKEN, price: 8, quantity: 0, stockLimit: 520 },
    [IngredientName.BREAD]: { name: IngredientName.BREAD, price: 2, quantity: 250, stockLimit: 500 },
    [IngredientName.MILK]: { name: IngredientName.MILK, price: 4, quantity: 230, stockLimit: 450 },
    [IngredientName.TOMATO]: { name: IngredientName.TOMATO, price: 2, quantity: 240, stockLimit: 450 },
    [IngredientName.GARLIC]: { name: IngredientName.GARLIC, price: 2, quantity: 280, stockLimit: 550 },
    [IngredientName.SALAMI]: { name: IngredientName.SALAMI, price: 4, quantity: 200, stockLimit: 400 },
    [IngredientName.BEEF]: { name: IngredientName.BEEF, price: 13, quantity: 210, stockLimit: 420 },
    [IngredientName.CHEESE]: { name: IngredientName.CHEESE, price: 5, quantity: 190, stockLimit: 400 },
    [IngredientName.MOZZARELlA]: { name: IngredientName.MOZZARELlA, price: 3, quantity: 180, stockLimit: 380 },
    [IngredientName.ONION]: { name: IngredientName.ONION, price: 2, quantity: 260, stockLimit: 500 },
    [IngredientName.POTATO]: { name: IngredientName.POTATO, price: 3, quantity: 270, stockLimit: 520 },
    [IngredientName.MUSHROOM]: { name: IngredientName.MUSHROOM, price: 6, quantity: 180, stockLimit: 350 },
}
export const MetroIngredients = Object.values(MetroIngredientsMap)

const ProfiIngredientsMap: Partial<Record<IngredientName, ProviderIngredient>> = {
    [IngredientName.BACON]: { name: IngredientName.BACON, price: 10, quantity: 120, stockLimit: 260 },
    [IngredientName.CHICKEN]: { name: IngredientName.CHICKEN, price: 9, quantity: 0, stockLimit: 300 },
    [IngredientName.BREAD]: { name: IngredientName.BREAD, price: 2, quantity: 170, stockLimit: 320 },
    [IngredientName.MILK]: { name: IngredientName.MILK, price: 3, quantity: 180, stockLimit: 330 },
    [IngredientName.TOMATO]: { name: IngredientName.TOMATO, price: 2, quantity: 160, stockLimit: 300 },
    [IngredientName.GARLIC]: { name: IngredientName.GARLIC, price: 2, quantity: 190, stockLimit: 360 },
    [IngredientName.SALAMI]: { name: IngredientName.SALAMI, price: 7, quantity: 125, stockLimit: 250 },
    [IngredientName.CABBAGE]: { name: IngredientName.CABBAGE, price: 4, quantity: 140, stockLimit: 280 },
    [IngredientName.CHEESE]: { name: IngredientName.CHEESE, price: 5, quantity: 135, stockLimit: 260 },
    [IngredientName.ONION]: { name: IngredientName.ONION, price: 2, quantity: 200, stockLimit: 360 },
    [IngredientName.POTATO]: { name: IngredientName.POTATO, price: 3, quantity: 210, stockLimit: 380 },
    [IngredientName.MUSHROOM]: { name: IngredientName.MUSHROOM, price: 6, quantity: 120, stockLimit: 240 },
}
export const ProfiIngredients = Object.values(ProfiIngredientsMap)

export function getHappyScenarioConfig() {

    //logConfig(ConfigMessages.providerConfig.happyScenario);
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