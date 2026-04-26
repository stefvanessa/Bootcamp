import { IngredientName } from "../../Ingredient/IngredientEnums";
import { storageMeat, storageRaw } from "../../main";
import { logConfig } from "../../shared/logger";
import { ConfigMessages } from "../messagesConfig";

export function getRandomIngredientHappyScenario() {
  //logConfig(ConfigMessages.storageConfig.happyScenario)
  const flows = [
    { storage: storageMeat, ingredient: IngredientName.BACON, quantity: 6 },
    { storage: storageMeat, ingredient: IngredientName.BEEF, quantity: 9 },
    { storage: storageMeat, ingredient: IngredientName.CHICKEN, quantity: 20 },
    { storage: storageMeat, ingredient: IngredientName.FISH, quantity: 10 },
    { storage: storageMeat, ingredient: IngredientName.HAM, quantity: 5 },
    { storage: storageMeat, ingredient: IngredientName.MINCED_MEAT, quantity: 15 },
    { storage: storageMeat, ingredient: IngredientName.PORK, quantity: 14 },
    { storage: storageMeat, ingredient: IngredientName.RIBS, quantity: 5 },
    { storage: storageMeat, ingredient: IngredientName.SALAMI, quantity: 25 },
    { storage: storageMeat, ingredient: IngredientName.SAUSAGE, quantity: 7 },
    { storage: storageMeat, ingredient: IngredientName.TURKEY, quantity: 4 },
    { storage: storageRaw, ingredient: IngredientName.BELL_PEPPER, quantity: 15 },
    { storage: storageRaw, ingredient: IngredientName.BREAD, quantity: 6 },
    { storage: storageRaw, ingredient: IngredientName.BURGER_BUNS, quantity: 7 },
    { storage: storageRaw, ingredient: IngredientName.CABBAGE, quantity: 7 },
    { storage: storageRaw, ingredient: IngredientName.CARROT, quantity: 8 },
    { storage: storageRaw, ingredient: IngredientName.CHEESE, quantity: 26 },
    { storage: storageRaw, ingredient: IngredientName.CUCUMBER, quantity: 35 },
    { storage: storageRaw, ingredient: IngredientName.DOUGH, quantity: 5 },
    { storage: storageRaw, ingredient: IngredientName.GARLIC, quantity: 18 },
    { storage: storageRaw, ingredient: IngredientName.LETTUCE, quantity: 6 },
    { storage: storageRaw, ingredient: IngredientName.MILK, quantity: 31 },
    { storage: storageRaw, ingredient: IngredientName.MOZZARELlA, quantity: 30 },
    { storage: storageRaw, ingredient: IngredientName.MUSHROOM, quantity: 43 },
    { storage: storageRaw, ingredient: IngredientName.ONION, quantity: 30 },
    { storage: storageRaw, ingredient: IngredientName.POTATO, quantity: 35 },
    { storage: storageRaw, ingredient: IngredientName.RADISH, quantity: 5 },
    { storage: storageRaw, ingredient: IngredientName.SALAD, quantity: 25 },
    { storage: storageRaw, ingredient: IngredientName.TOMATO, quantity: 25 },
    { storage: storageRaw, ingredient: IngredientName.YOGURT, quantity: 16 },
    { storage: storageRaw, ingredient: IngredientName.ZUCCHINI, quantity: 10 },
  ];

  const randomIndex = Math.floor(Math.random() * flows.length);
  return flows[randomIndex]!;
}
