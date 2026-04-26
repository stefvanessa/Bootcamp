import { Storage } from "./Storage/Storage";
import { Dispatch } from "./Dispatch/Dispatch";
import { OrderQueue } from "./Order/OrderQueue";
import { GoFor } from "./GoFor/GoFor";
import { GoForPool } from "./GoFor/GoForPool";
import { Provider } from "./Provider/Provider";
import { StorageHandler } from "./StorageHandler/StorageHandler";
import * as intermediateObject from "./shared/intermediateObjects";
import { StorageType } from "./Storage/StorageEnums";
import { getProviders } from "./config/provider.config";
import { IngredientName } from "./Ingredient/IngredientEnums";
//import { getRandomIngredientFlow } from "./config/removeIngredientsScenarios/happyScenario";
//import { getRandomIngredientFlow } from "./config/removeIngredientsScenarios/removeFullQuantity";
import { goForPoolInstance, MainMessages } from "./config/messagesConfig";
import { getRandomIngredient } from "./config/storageConfig";
import { logDispatch, logError, logGoFor, logMain, logStorage, logStorageHandler } from "./shared/logger";

export let storageMeat: Storage;
export let storageRaw: Storage;
let dispatch: Dispatch;
let storageHandler: StorageHandler;
let goForPool: GoForPool;
let orderQueue: OrderQueue;
let providers: Provider[];
//let storageHandlerBusy = false;

/**
* This function removes an random ingredient from a storage
*/
function removeIngredient() {
  const flow = getRandomIngredient();
  flow.storage.removeIngredient(flow.ingredient, flow.quantity)
    .then(() => {
      //console.log("[STORAGE]", flow.quantity, "units of", flow.ingredient, "were removed.");
    })
    .catch((error) => {
      logError(error instanceof Error ? error.message : error);
    });
}

/**
* This function removes an random ingredient from a storage every 2 seconds
*/
function startRemovingIngredientLoop() {
  setInterval(() => {
    removeIngredient();
  }, 2000);
}

/**
* This function handles the output of the dispatch flow
*/
function dispatchFlow() {
  dispatch.ingestNotifications()
    .then(() => {
      //console.log("[DISPATCH] Notifications processed");
    })
    .catch((error) => {
      logDispatch(error instanceof Error ? error.message : error);

    });

}

/**
* This function calls every 2 seconds the dispatch handling flow
*/
function startDispatchLoop() {
  setInterval(() => {
    dispatchFlow();
  }, 2000);
}

/**
* This function handles the output of the goFor flow
*/
function goForFlow(currentGoFor: GoFor) {
  currentGoFor.goToWork()
    .then(() => {
      //console.log("[GOFOR RESULT]", result);
    })
    .catch((error) => {
      logGoFor(error instanceof Error ? error.message : error);
    });
}

/**
 * This function calls every 2 seconds the goFor handling flow
 */
function startGoForLoop() {
  setInterval(() => {
    let currentGoFor: GoFor;
    try {
      currentGoFor = goForPool.getNextGoFor();
    } catch (error) {
      console.log("[GOFOR LOOP]", error instanceof Error ? error.message : error);
      return;
    }
    goForFlow(currentGoFor)

  }, 2000);
}

/**
* This function handles the output of the storageHandler flow
*/
function storageHandlerFlow() {
  storageHandler.receiveOrder()
    .then(() => {
      //console.log("[STORAGE HANDLER] Delivery processed");
    })
    .catch((error) => {
      logStorageHandler(error instanceof Error ? error.message : error);
    });

}

/**
 * This function calls every 2 seconds the StorageHandler handling flow
 */
function startStorageHandlerLoop() {
  setInterval(() => {
    storageHandlerFlow()
  }, 2000);
}

/**
 * This function populates the goForPool with GoFor instances
 */
function populateGoForPool() {
  for (let index = 0; index < goForPoolInstance.getMaxGoFor(); index++) {
    const goFor = new GoFor();

    try {
      goForPoolInstance.addGoFor(goFor);
    } catch (error) {
      console.log((error as Error).message);
    }
  }
}

/**
 * This function initializes all needed components for this project
 */
function initializeComponents() {
  intermediateObject.clearActiveOrders();
  intermediateObject.notificationQueue.length = 0;
  intermediateObject.ordersFromProviders.length = 0;

  storageMeat = new Storage(StorageType.MEAT);
  storageRaw = new Storage(StorageType.RAW);
  dispatch = new Dispatch();
  storageHandler = new StorageHandler([storageMeat, storageRaw]);
  goForPool = GoForPool.getInstance();
  orderQueue = OrderQueue.getInstance();
  providers = getProviders();

  goForPool.setGoFor([]);
  populateGoForPool();
}

// used for sync scenarios, for testing
function startFlow(): Promise<void> {
  let currentGoFor: GoFor;

  const promise = new Promise<void>((resolve, reject) => {
    initializeComponents();

    storageRaw.removeIngredient(IngredientName.GARLIC, 13)
      .then(() => {
        return dispatch.ingestNotifications();
      })
      .then(() => {
        console.log("Order queue after ingest:", orderQueue["queue"]);
        currentGoFor = goForPool.getNextGoFor();
        return currentGoFor.goToWork();
      })
      .then(() => {
        console.log("Orders from providers:", intermediateObject.ordersFromProviders);
        return storageHandler.receiveOrder();
      })
      .then(() => {
        console.log("CHICKEN after refill:", storageMeat["storageIngredients"].get(IngredientName.CHICKEN));
        resolve();
      })
      .catch((error: Error) => {
        console.log("Flow error:", error.message);
        reject(error);
      });
  }); return promise;
}

function main() {
  logMain(MainMessages.flowStart);
  logMain(MainMessages.scenario(process.argv[2]!, process.argv[3]!))
  initializeComponents();
  const removeIngredientLoop = startRemovingIngredientLoop();
  const dispatchLoop = startDispatchLoop();
  const goForLoop = startGoForLoop();
  const storageLoop = startStorageHandlerLoop();
}
if (require.main === module)
  main();

