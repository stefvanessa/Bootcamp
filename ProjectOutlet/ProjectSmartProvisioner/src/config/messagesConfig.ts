import { randomUUID, UUID } from "node:crypto";
import { calculatePercentage } from "../shared/helperFunctions";
import { Order } from "../Order/OrderType";
import { IngredientName } from "../Ingredient/IngredientEnums";
import { OrderPriority } from "../Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../Order/Enums/OrderStatusEnum";
import { GoForPool } from "../GoFor/GoForPool";
import { ProviderIngredient } from "../Ingredient/IngredientTypes";
import { Provider } from "../Provider/Provider";
import { ProviderNames } from "../Provider/ProviderEnums";
import chalk from "chalk";
import { ordersToEnqueue } from "../shared/intermediateObjects";
//orderQueue


//used to initially set the goFor order attribute
export const defaultOrder: Order = {
    id: "noId",
    ingredient: IngredientName.DEFAULT_INGREDIENT_NAME,
    requiredQuantity: 0,
    priority: OrderPriority.BATCH,
    status: OrderStatus.PROCESSING,
};

//used for return message when an order is added to OrderQueue


//used for return message when an order is canceled
export const orderCanceled: string = "The order was canceled.";
// GoFor
//used for initializing the TTl attribute
export const defaultTTL: number = 500;
//used for initializing the goForFunds attribute
export const defaultGoForFunds: number = 200;



//GoForPool
//the only goForPool object
export const goForPoolInstance = GoForPool.getInstance();


//Provider
//used as an return message when a provider sells an ingredient and his quantity is reduced

//used as a return message when extra quantity is added to an ingredient

// export const GoForPoolMessages = {
//     getNextGoForMessage: (id: UUID) => {
//         console.log(chalk.bold.cyan(`This goFor is available for work: ${id}\n`));
//     }
// }
// =========================
// ERROR MESSAGES
// =========================
export const ErrorMessages = {
    invalidQuantity: "The requested quantity is invalid.",
    // Operation errors
    canNotAssignOrder: chalk.bold.rgb(255, 0, 0)("Can not assign an order to this goFor"),
    //used for error message when there are no more orders in the queue
    noOrdersInTheQueue: chalk.bold.rgb(255, 0, 0)("[OrderQueue] Do not have any orders that you can take!\n"),
    //used for error message when an order can not be  added to OrderQueue
    orderNotAddedToTheQueue: chalk.bold.rgb(255, 0, 0)("The order was not added to the OrderQueue."),
    //used for a error message when, the goFor want to check the providers that can fulfill his order, but the order has not been set yet
    canNotCheckProviders: chalk.bold.rgb(255, 0, 0)("Could not check the providers because the order is set to defaultOrder"),
    //used as a error message when an error can not be handled
    canNotHandleError: chalk.bold.rgb(255, 0, 0)("this error can not be handled"),
    //used when an unexpected error is thrown
    unexpectedError: chalk.bold.rgb(255, 0, 0)("Unexpected error, can not handle it"),
    //used for error message when an amount is not a positive number
    invalidAmount: chalk.bold.rgb(255, 0, 0)("This amount is invalid"),
    //used for error message when, the providers do not have the requested ingredient from the order
    noProvidersFound: chalk.bold.rgb(255, 0, 0)("None of the providers could fulfill your order!"),
    //used for error message when, the goFor tries to buy the order that has not been set yet
    canNotBuyIngredient: chalk.bold.rgb(255, 0, 0)("The ingredient couldn't be bought"),
    //used for error message when, the goFo order attribute has not been set set, and target providers were not established
    canNotPayOrder: chalk.bold.rgb(255, 0, 0)("This order can not be paid"),
    //used for error message when, the goFo tries to cancel an incorrect order.
    canNotCancelOrder: chalk.bold.rgb(255, 0, 0)("This order can not be canceled"),
    //used for error message when, the maximum limit of the foForPool was reached
    maximumLimitReached: chalk.bold.rgb(255, 0, 0)("The max number of GoFors was reached"),
    //used for error message when, the minimum limit of the foForPool was reached
    minimumLimitReached: chalk.bold.rgb(255, 0, 0)("The min number of GoFors was reached"),
    //used for error message when none of the GoFors are available
    noAvailableGoFors: chalk.bold.rgb(255, 0, 0)("None of the GoFors are available. "),
    //used for error message, when the goFor you want to remove from the pool was not found
    goForNotFound: chalk.bold.rgb(255, 0, 0)("This goFor is not in the goFor[] array."),
    //used for error message, when the goFor you want to add is already in the GoForPool
    goForAlreadyInThePool: chalk.bold.rgb(255, 0, 0)("This goFor is already in the pool, can not add it again."),
    //used for error message, when the goFor you want to add in the goForPool, has an Active state.
    goForWrongState: chalk.bold.rgb(255, 0, 0)("This goFor is in the wrong state"),
    //used as an error message when an ingredient is not found in the provider ingredient list
    ingredientNotFound: chalk.bold.rgb(255, 0, 0)("Could not find this ingredient!"),
    //used as an error message when the calculated percentage is not a positive number
    invalidPercentage: chalk.bold.rgb(255, 0, 0)("The percentage is invalid"),
    negativeQuantity: chalk.bold.rgb(255, 0, 0)("Invalid operation: quantity must be a positive number"),
    storageIngredientNotFound: chalk.bold.rgb(255, 0, 0)("Invalid operation: ingredient not found in storage"),
    storageNotFound: chalk.bold.rgb(255, 0, 0)("Invalid operation: storage not found"),
    exceedsMaxCapacity: chalk.bold.rgb(255, 0, 0)("Invalid operation: quantity exceeds maximum capacity"),
    belowMinCapacity: chalk.bold.rgb(255, 0, 0)("Invalid operation: quantity goes below minimum capacity"),
    quantityAboveMax: chalk.bold.rgb(255, 0, 0)("Invalid operation: quantity exceeds the maximum capacity"),
    quantityOutsideOfBounds:
        chalk.bold.rgb(255, 0, 0)("Invalid operation: current quantity must be greater than or equal to the minimum quantity and less than the maximum quantity"),
    deliveryExceeded:
        chalk.bold.rgb(255, 0, 0)("Invalid operation: delivery quantity exceeded the required quantity"),
    // Configuration errors
    negativeConfigValue: chalk.bold.rgb(255, 0, 0)("Invalid configuration: values cannot be negative"),
    invalidMinMaxRelation:
        chalk.bold.rgb(255, 0, 0)("Invalid configuration: minimum must be less than maximum"),
    // Generic errors
    undefinedValue: chalk.bold.rgb(255, 0, 0)("Undefined value encountered"),
    ingredientUpdateFailed: (ingredient: IngredientName) =>
        chalk.bold.rgb(255, 0, 0)("Invalid operation: ingredient update validation failed " + ingredient),
    notificationValidationFailed: chalk.bold.rgb(255, 0, 0)("Invalid operation: notification is invalid"),
};
// =========================
// DISPATCH LOG MESSAGES
// =========================
export const DispatchMessages = {
    ingestNotifications: {
        queueEmpty: "No shortage alerts at the moment — nothing to do.\n",
        invalidNotification: "Received a malformed shortage alert — skipping it.",
        fetched: (count: number) => `${count} shortage alert(s) received — evaluating orders now.\n`,
    },
    processNotifications: {
        nonePriority: (ingredient: string) =>
            `${ingredient} stock is healthy — no restock needed.`,
        orderCreated: (ingredient: string, priority: string) =>
            `New ${priority} order placed for ${ingredient}.`,
        enqueuedCount: (count: number) =>
            count > 0
                ? `Dispatch finished processing the notifications — ${count} new order(s) queued for purchasing.`
                : `Dispatch finished processing the notifications — no new orders were needed this cycle.`,
        invalidNotification: (ingredient: string) =>
            `Invalid alert for ${ingredient}, skipping.`,
    },
    createAndEnqueueOrder: {
        duplicatePriority: (ingredient: string, priority: string) =>
            `Skipping ${ingredient} — a ${priority} order is already in progress.`,
        orderEnqueued: (ingredient: string, quantity: number, priority: string) =>
            `Order queued: ${quantity} units of ${ingredient} [${priority} priority].`,
    },
    setOrderPriority: {
        none: (ingredient: string) => `${ingredient} stock is healthy — no order required.`,
        batch: (ingredient: string) => `${ingredient} stock is running low — scheduling a BATCH restock.`,
        urgent: (ingredient: string) => `${ingredient} stock is critically low! Placing an URGENT restock order.`,
    },
};
// =========================
// STORAGE LOG MESSAGES
// =========================
export const StorageMessages = {
    addIngredient: {
        success: (ingredient: string, quantity: number, newStock: number, storageType: string) =>
            `${quantity} units of ${ingredient} restocked in ${storageType} Storage. New stock: ${newStock} units.`,
    },
    removeIngredient: {
        success: (ingredient: string, quantity: number, remaining: number, storageType: string) =>
            `${quantity} units of ${ingredient} consumed from ${storageType} Storage. Remaining stock: ${remaining} units.\n`,
    },
    detectShortages: {
        shortagesCount: (count: number) =>
            count > 0 ? `Detected ${count} shortage(s).` : `No shortages detected.`,
    },
    notifyShortage: {
        notificationCreated: (ingredient: string, current: number, max: number, percentage: number) =>
            `LOW STOCK ALERT — ${ingredient} is running low! Only ${current} of ${max} units left (${percentage.toFixed(0)}% remaining). Notifying Dispatch...`,
    },
    validateStorageType: {
        notFound: "Storage setup failed: unrecognized storage type.",
    },
};
// =========================
// STORAGE HANDLER LOG MESSAGES
// =========================
export const StorageHandlerMessages = {
    receiveOrder: {
        noOrdersFromProviders: "No incoming deliveries to process at the moment.\n",
        busyStorageHandler: "Storage Handler is busy processing a delivery — next one will be handled shortly.",
    },
    validateProviderOrder: {
        noOrder: "Delivery rejected: missing order information.",
        invalid: (orderId: string) =>
            `Delivery rejected — order ${orderId} failed validation checks.`,
        valid: (orderId: string) =>
            `Delivery verified — order ${orderId} is ready for processing.`,
    },
    processOrder: {
        partialDelivery: (ingredient: string, accumulated: number, required: number) =>
            `Partial delivery: ${accumulated} of ${required} units of ${ingredient} received (${Math.round(calculatePercentage(accumulated, required, 0))}%). Waiting for more...`,
        refillTriggered: (ingredient: string, quantity: number) =>
            `Final delivery confirmed! Adding ${quantity} units of ${ingredient} back to storage.\n`,
        quantityOverflow: (orderId: string, accumulated: number, required: number) =>
            `Delivery error: received ${accumulated} units but only ${required} were ordered (order ${orderId}).`,
        storageNotFound: (ingredient: string) =>
            `Delivery error — no storage found for ${ingredient}. Cannot restock.`,
    },
    accumulateOrderIngredients: {
        overflow: (orderId: string, receivedQuantity: number, requiredQuantity: number) =>
            `Overflow detected for order ${orderId} — received ${receivedQuantity} units but only ${requiredQuantity} were needed. Capping at required quantity.`,
    }
};
// =========================
// GO FOR LOG MESSAGES
// =========================
export const GoForMessages = {
    goToWorkMessage: () =>
        "GoFor is checking the Order Queue...\n", //removed \n and [>], old: \n[>] GoFor goes to work...\n
    getOrderMessage: (id: string, orderIngredient: IngredientName) =>
        `GoFor took the ${id} order from the Order Queue for ingredient: ${orderIngredient}`, //removed \t, old: same but with '\t' in front
    buyOrderMessage: () =>
        `Processing order...\n`, // removed \n and [>], old: \n[>] Buying process starts...\n
    getProvidersWithIngredientMessage: (ingredient: IngredientName) =>
        `GoFor searches for providers that have the ingredient: ${ingredient}...`, //same as line 231, old: `\n[>] GoFor searches for providers that have the ingredient: ${ingredient}...\n`
    foundIngredientMessage: (providerName: ProviderNames) =>
        `Order ingredient found at ${providerName}`, //same as line 234
    ingredientNotFoundAtThisProviderMessage: (providerName: ProviderNames) =>
        `GoFor goes to ${providerName}, but ${GoForMessages.providerCanNotSupplyIngredient}`, //combined providerCanNotSupplyIngredient with the rest of the string
    sortProvidersByPriceMessageStart: "Sorting the providers by price...", //same as line 231
    sortProvidersByPriceMessage: (providerName: ProviderNames, price: number) =>
        `${providerName} : ${price}`, //same as line 234
    buyFromProvidersForBatchMessage: `Buying batching order...`, //    this message  |
    buyFromProvidersForUrgentMessage: (orderIngredient: IngredientName, providerName: ProviderNames) =>
        `Trying to buy urgent order: ${orderIngredient} from ${providerName}, but this provider does not carry this ingredient`, // and this message  | => same as line 231 
    handleBatchOrderMessage: "The GoFor handles the batching order", //same as line 234
    handleUrgentOrderMessage: "The GoFor handles the urgent order", //same as line 234
    payForIngredientMessage: (cost: number, providerName: ProviderNames, ingredient: IngredientName) =>
        `GoFor pays ${cost} euros to ${providerName} for the ${ingredient}`, //same as line 234
    manageCanceledOrderMessage: (orderIngredient: IngredientName) =>
        `The GoFor canceled the order because none of the providers have ${orderIngredient}`, // same as line 234
    removedFunds: "Funds were removed from the GoFor Funds",
    paidMessage: "The order is paid",
    suppliedQuantityIsZero: "The supplied quantity that this providers has is zero.",
    batchOrderPaid: "This batching order has been paid",
    urgentOrderPaid: "This urgent order has been paid",
    orderStatusChanged: "The status of the order changed ",
    handlingBatchOrder: "Handling batching order",
    handlingUrgentOrder: "Handling urgent order",
    OrderBackTheQueue: "The order has sent back to the queue",

    //used for a return message when the goFor is reset successfully.
    goForWasReset: "The GoFor was successfully reset",
    //used as a return  message wen a goFor has enough money to pay the order
    goForHasEnoughMoney: "The goFor has enough money",

    //used as an return  value when funds were added to the goFor
    addedGoForFunds: "Funds were added to the GoFor Funds",
    //used as a return message when a goFor is added back to The goForPool
    goForBackInThePool: "The goFor instance has been inserted back to the GoForPool.\n",
    //used as an return message when funds are removed from the goForFunds


    noFundsToCheck: "There are no target providers, can not check the funds.",
    canNotAssignOrder: "Can not assign an order to this goFor",
    providerCanNotSupplyIngredient: "this provider does not carry the order ingredient",
    orderCanceled: "The order was canceled.",
}
// =========================
// GO FOR POOL LOG MESSAGES
// =========================
export const GoForPoolMessages = {
    getNextGoForMessage: (id: UUID) =>
        `This goFor is available for work: ${id} \n`, //removed \n from the end of the string
    goForAddedMessage: (length: number) =>
        `GoFor added to the pool, current number of available GoFors: ${length}`, // same as line 258
    goForRemoved: "GoFor removed from the GoForPool",

    //used for return message when an goFor was successfully added to the Pool
    goForAdded: "GoFor added to the GoForPool"
}

// =========================
// ORDER QUEUE LOG MESSAGES
// =========================
export const OrderQueueMessages = {
    orderQueueSorted: "The Order Queue was sorted based on priority.",
    enqueueMessage: (id: string, orderIngredient: IngredientName) =>
        `Order ${id} added to the Order Queue for ingredient: ${orderIngredient}\n`, //same as line 231
    orderAddedToTheQueue: "The order was added to the OrderQueue.",
}

// =========================
// PROVIDER LOG MESSAGES
// =========================
export const ProviderMessages = {
    handlePaymentMessage: (name: ProviderNames, ingredient: IngredientName, suppliedQuantity: number, cost: number) =>
        `${name} is handling the payment for the ${ingredient}, quantity: ${suppliedQuantity}, cost: ${cost}`, //same as line 231
    reduceIngredientStockMessage: (name: ProviderNames, ingredient: IngredientName, quantity: number) =>
        `${name} reduces the stock for ${ingredient} with ${quantity} units`, //same as line 234
    refillIngredientAmountMessage: (name: ProviderNames, ingredient: IngredientName) =>
        `${name}: The ingredient: ${ingredient} stock is bellow 20%`, //same as line 234
    noNeedToRefillMessage: (name: ProviderNames, ingredient: IngredientName) =>
        `${name}: The ingredient: ${ingredient} was refilled`, //same as line 234
    sendIngredientsMessage: (name: ProviderNames, quantity: number, ingredient: IngredientName) =>
        `${name} sends ${quantity} units of ${ingredient} to the Storage Handler\n`, //same as line 234
    addedFundsMessage: (name: ProviderNames, amount: number) =>
        `${name} added ${amount} to his funds`, //same as line 234
    receiveFundsMessage: (name: ProviderNames, amount: number) =>
        `${name} receives from the goFor ${amount} euros`, //same as line 234
    paymentReceived: "The payment was received.",
    soldIngredient: "The ingredient was sold",
    ingredientStockReduced: "The ingredient stock was reduced",
    stockRefilled: "The stock was refilled",
    noNeedToRefillStock: "No need to refill the stock",
    addedQuantity: "Quantity added",
    //used as an return message when an ingredient stock is refilled

    addedProviderFunds: "Funds were added to the Provider's Funds",
}

// =========================
// CONFIG MESSAGES
// =========================
export const ConfigMessages = {
    providerConfig: {
        happyScenario: "Using the following scenario for the Provider — Happy Scenario",
        lowQuantityScenario: "Using the following scenario for the Provider — Low Quantity Scenario",
        oneProviderHasIngredientScenario: "Using the following scenario for the Provider — Only One Provider Has The Ingredient Scenario",
        quantityZero: "Using the following scenario for the Provider — Quantity Zero Scenario"
    },
    storageConfig: {
        happyScenario: "Using the following scenario for the Storage — Happy Scenario",
        removeFullScenario: "Using the following scenario for the Storage — Remove Full Quantity Scenario"
    }
}


// =========================
// MAIN MESSAGES
// =========================

export const MainMessages = {
    flowStart: `FLOW STARTED`,
    scenario: (providerScenario: string, storageScenario: string) =>
        `The following scenarios are being used: ${storageScenario} (storage), ${providerScenario} (provider).\n`
}