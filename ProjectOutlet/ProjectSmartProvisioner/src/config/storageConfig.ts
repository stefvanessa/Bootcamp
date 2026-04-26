import { IngredientName } from "../Ingredient/IngredientEnums";
import { StorageIngredient } from "../Ingredient/IngredientTypes";
import { StorageType } from "../Storage/StorageEnums";
import { getRandomIngredientHappyScenario } from "./removeIngredientsScenarios/happyScenario";
import { getRandomIngredientFullQuantity } from "./removeIngredientsScenarios/removeFullQuantity";

/**Represents the batching threshold */
export const BATCH_THRESHOLD = 75;

/**Represents the urgent threshold */
export const URGENT_THRESHOLD = 25;

/**Represents the simulated delay (ms) for removing an ingredient from storage */
export const REMOVE_INGREDIENT_DELAY = 500;

/**Represents the simulated delay (ms) for sending a shortage notification */
export const NOTIFY_SHORTAGE_DELAY = 500

/**Represents the simulated delay (ms) for refilling an ingredient into storage */
export const REFILL_DELAY = 500;

/**Represents how often (ms) StorageHandler polls the queue waiting for the next partial delivery */
export const WAIT_FOR_DELIVERY_INTERVAL = 500;

/**Represents the meat storage and the ingredients that can be contained by it. */
export const meatStorage: StorageIngredient[] = [
  {
    name: IngredientName.BACON,
    currentQuantity: 10,
    maxQuantity: 10,
    minQuantity: 0,
  },
  {
    name: IngredientName.CHICKEN,
    currentQuantity: 20,
    maxQuantity: 20,
    minQuantity: 0,
  },
  {
    name: IngredientName.PORK,
    currentQuantity: 15,
    maxQuantity: 15,
    minQuantity: 0,
  },
  {
    name: IngredientName.BEEF,
    currentQuantity: 12,
    maxQuantity: 12,
    minQuantity: 0,
  },
  {
    name: IngredientName.SAUSAGE,
    currentQuantity: 18,
    maxQuantity: 18,
    minQuantity: 0,
  },
  {
    name: IngredientName.HAM,
    currentQuantity: 14,
    maxQuantity: 14,
    minQuantity: 0,
  },
  {
    name: IngredientName.SALAMI,
    currentQuantity: 16,
    maxQuantity: 16,
    minQuantity: 0,
  },
  {
    name: IngredientName.MINCED_MEAT,
    currentQuantity: 10,
    maxQuantity: 10,
    minQuantity: 0,
  },
  {
    name: IngredientName.RIBS,
    currentQuantity: 8,
    maxQuantity: 8,
    minQuantity: 0,
  },
  {
    name: IngredientName.TURKEY,
    currentQuantity: 12,
    maxQuantity: 12,
    minQuantity: 0,
  },
];

/**Represents the raw storage and the ingredients that can be contained by it. */
export const rawStorage: StorageIngredient[] = [
  {
    name: IngredientName.TOMATO,
    currentQuantity: 30,
    maxQuantity: 30,
    minQuantity: 0,
  },
  {
    name: IngredientName.SALAD,
    currentQuantity: 25,
    maxQuantity: 25,
    minQuantity: 0,
  },
  {
    name: IngredientName.ONION,
    currentQuantity: 20,
    maxQuantity: 20,
    minQuantity: 0,
  },
  {
    name: IngredientName.GARLIC,
    currentQuantity: 15,
    maxQuantity: 15,
    minQuantity: 0,
  },
  {
    name: IngredientName.CUCUMBER,
    currentQuantity: 18,
    maxQuantity: 18,
    minQuantity: 0,
  },
  {
    name: IngredientName.BELL_PEPPER,
    currentQuantity: 20,
    maxQuantity: 20,
    minQuantity: 0,
  },
  {
    name: IngredientName.CARROT,
    currentQuantity: 22,
    maxQuantity: 22,
    minQuantity: 0,
  },
  {
    name: IngredientName.POTATO,
    currentQuantity: 40,
    maxQuantity: 40,
    minQuantity: 0,
  },
  {
    name: IngredientName.MUSHROOM,
    currentQuantity: 16,
    maxQuantity: 16,
    minQuantity: 0,
  },
  {
    name: IngredientName.ZUCCHINI,
    currentQuantity: 14,
    maxQuantity: 14,
    minQuantity: 0,
  },
];

/**
  Represents the configuration for each storage type.
  @remarks Each storage type contains only certain ingredients so that's why this configuration was made.
*/
export const STORAGE_TYPE_CONFIG: Record<StorageType, StorageIngredient[]> = {
  [StorageType.MEAT]: meatStorage,
  [StorageType.RAW]: rawStorage,
}

enum Scenario {
  HAPPY_SCENARIO = "happy_scenario",
  FULL_QUANTITY = "full_quantity",
}


export function getRandomIngredient() {
  let entry;
  switch (scenario) {
    case Scenario.HAPPY_SCENARIO:
      {
        entry = getRandomIngredientHappyScenario()
        return entry;
      }
    case Scenario.FULL_QUANTITY:
      {
        entry = getRandomIngredientFullQuantity()
        return entry;
      }

    default:
      {
        entry = getRandomIngredientHappyScenario()
        return entry;
      }
  }
}

const scenario = process.argv[2];

if (!scenario && require.main === module) {
  console.error("Please choose a valid scenario!!");
  process.exit(1);
}