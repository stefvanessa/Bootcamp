"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.meatStorage = exports.rawStorage = exports.kitchenToolsFactory = void 0;
exports.createDefaultAmountOfSlicers = createDefaultAmountOfSlicers;
exports.createDefaultAmountOfMixers = createDefaultAmountOfMixers;
exports.createDefaultAmountOfGrills = createDefaultAmountOfGrills;
exports.createDefaultAmountOfStoves = createDefaultAmountOfStoves;
exports.initChefPool = initChefPool;
exports.initRandomOrder = initRandomOrder;
exports.initNewOrderQueue = initNewOrderQueue;
exports.initNewOrderQueueActivity = initNewOrderQueueActivity;
exports.initCompletedOrderQueue = initCompletedOrderQueue;
const chalk_1 = __importDefault(require("chalk"));
const cli_table3_1 = __importDefault(require("cli-table3"));
const unique_names_generator_1 = require("unique-names-generator");
const bzl_1 = require("../bzl");
const CompletedOrderQueue_1 = require("../bzl/CompletedOrderQueue");
const deafaultOrderQueueConfig_1 = require("../config/deafaultOrderQueueConfig");
const defaultChefPoolConfig_1 = require("../config/defaultChefPoolConfig");
const defaultOrderConfig_1 = require("../config/defaultOrderConfig");
const defaultProductConfig_1 = require("../config/defaultProductConfig");
const defaultProducts_1 = require("../config/defaultProducts");
const enums_1 = require("../enums/enums");
const defaultToolConfig_1 = require("../config/defaultToolConfig");
const ChefHelpers_1 = require("../helper/ChefHelpers");
const initializationHelpers_1 = require("../helper/initializationHelpers");
const chefPoolMessages_1 = require("../infoMessages/chefPoolMessages");
exports.kitchenToolsFactory = new bzl_1.KitchenTools();
function createDefaultAmountOfSlicers() {
    const slicerArray = [];
    for (let i = 1; i <= defaultToolConfig_1.nrOfSlicers; i++) {
        const slicer = exports.kitchenToolsFactory.createTool(enums_1.ToolVariations.slicer, `Slicer ${i}`);
        slicerArray.push(slicer);
    }
    console.log(`There are ${defaultToolConfig_1.nrOfSlicers} slicers available.`);
    return slicerArray;
}
function createDefaultAmountOfMixers() {
    const mixerArray = [];
    for (let i = 1; i <= defaultToolConfig_1.nrOfMixers; i++) {
        const mixer = exports.kitchenToolsFactory.createTool(enums_1.ToolVariations.mixer, `Mixer ${i}`);
        mixerArray.push(mixer);
    }
    console.log(`There are ${defaultToolConfig_1.nrOfMixers} mixers available.`);
    return mixerArray;
}
function createDefaultAmountOfGrills() {
    const grillArray = [];
    for (let i = 1; i <= defaultToolConfig_1.nrOfGrills; i++) {
        const grill = exports.kitchenToolsFactory.createTool(enums_1.ToolVariations.grill, `Grill ${i}`);
        grillArray.push(grill);
    }
    console.log(`There are ${defaultToolConfig_1.nrOfGrills} grills available.`);
    return grillArray;
}
function createDefaultAmountOfStoves() {
    const stoveArray = [];
    for (let i = 1; i <= defaultToolConfig_1.nrOfStoves; i++) {
        const stove = exports.kitchenToolsFactory.createTool(enums_1.ToolVariations.stove, `Stove ${i}`);
        stoveArray.push(stove);
    }
    console.log(`There are ${defaultToolConfig_1.nrOfStoves} stoves available.`, "\n");
    return stoveArray;
}
const storageFactory = new bzl_1.Storage();
const provisioner = new bzl_1.Provisioner();
exports.rawStorage = storageFactory.createStorage(enums_1.StorageVariations.raw);
exports.meatStorage = storageFactory.createStorage(enums_1.StorageVariations.meat);
provisioner.startCheckingStorage(exports.rawStorage, "raw");
provisioner.startCheckingStorage(exports.meatStorage, "meat");
function initChefPool() {
    const chefPool = new bzl_1.ChefPool(defaultChefPoolConfig_1.MIN_CHEFS_NUMBER, defaultChefPoolConfig_1.MAX_CHEFS_NUMBER);
    console.log(`Chef Pool created successfully with a minimum of `, chalk_1.default.bold(`${defaultChefPoolConfig_1.MIN_CHEFS_NUMBER}`), ` and a maximum of `, chalk_1.default.bold(`${defaultChefPoolConfig_1.MAX_CHEFS_NUMBER}`), " allowed chefs.");
    for (let i = 0; i < defaultChefPoolConfig_1.MIN_CHEFS_NUMBER; i++) {
        const randomName = (0, unique_names_generator_1.uniqueNamesGenerator)({ dictionaries: [unique_names_generator_1.names] });
        const randomColor = (0, ChefHelpers_1.chooseRandomChefColor)();
        const message = chefPool.addChefs(new bzl_1.Chef(randomName, randomColor));
        if (message === chefPoolMessages_1.CHEF_ADDED) {
            console.log(chalk_1.default.hex(randomColor)(`Chef ${randomName} was added to the chef pool.`));
        }
        bzl_1.ChefPool.nrOfIdleChefs++;
        bzl_1.ChefPool.nrOfChefs++;
    }
    return chefPool;
}
function initRandomOrder() {
    const order = new bzl_1.Order(defaultOrderConfig_1.DEFAULT_CLIENT_ID);
    const defaultRecipiesFirstIndex = 0;
    const defaultRecipiesLastIndex = defaultProducts_1.DEFAULT_RECIPES.length - 1;
    // Chooses a number from the [MIN_PRODUCT_NUMBER, MAX_PRODUCT_NUMBER] interval - includes MIN_PRODUCT_NUMBER and MAX_PRODUCT_NUMBER
    const numberOfProducts = (0, initializationHelpers_1.pickRandomNumberBetweenInterval)(defaultOrderConfig_1.MIN_PRODUCT_ENTRIES, defaultOrderConfig_1.MAX_PRODUCT_ENTRIES);
    // Makes an order by choosing random recipies
    for (let i = 0; i < numberOfProducts; i++) {
        const recipeIndex = (0, initializationHelpers_1.pickRandomNumberBetweenInterval)(defaultRecipiesFirstIndex, defaultRecipiesLastIndex);
        const recipe = new bzl_1.Recipe(defaultProducts_1.DEFAULT_RECIPES[recipeIndex].productName, defaultProducts_1.DEFAULT_RECIPES[recipeIndex].ingredientList);
        const product = new bzl_1.Product(recipe);
        const randomProductQuantity = (0, initializationHelpers_1.pickRandomNumberBetweenInterval)(defaultProductConfig_1.MIN_PRODUCT_QUANTITY, defaultProductConfig_1.MAX_PRODUCT_QUANTITY);
        order.addEntry(product, randomProductQuantity);
    }
    return order;
}
function initNewOrderQueue() {
    const newOrderQueue = new bzl_1.NewOrderQueue();
    console.log("\n" + `Order Queue created successfully with a minimum of `, chalk_1.default.bold(`${deafaultOrderQueueConfig_1.MIN_ORDERS_NUMBER}`), ` and a maximum of `, chalk_1.default.bold(`${deafaultOrderQueueConfig_1.MAX_ORDERS_NUMBER}`), " allowed orders.");
    console.log(`An order can have a minimum of `, chalk_1.default.bold(`${defaultOrderConfig_1.MIN_PRODUCT_ENTRIES}`), ` and a maximum of `, chalk_1.default.bold(`${defaultOrderConfig_1.MAX_PRODUCT_ENTRIES}`), " allowed products.");
    console.log(`Each order will expire after`, chalk_1.default.bold(`${defaultOrderConfig_1.ORDER_TTL / 1000}`), "seconds.", "\n");
    return newOrderQueue;
}
function initNewOrderQueueActivity(newOrderQueue) {
    setInterval(() => {
        if (newOrderQueue.getCount() < deafaultOrderQueueConfig_1.MAX_ORDERS_NUMBER) {
            const order = initRandomOrder();
            newOrderQueue.enqueue(order);
            bzl_1.NewOrderQueue.nrOfNewOrders++;
            bzl_1.NewOrderQueue.nrOfOrders++;
            console.log("\n" + `Order with number`, chalk_1.default.bold(order.getOrderNumber()), `was created and added to the Order Queue.`);
            if (order.getExtendedEntries().size === 0) {
                console.log(`The order ${chalk_1.default.bold(order.getOrderNumber())} does not contain any products, the order will be abandoned.`, "\n");
                order.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
            }
            else {
                console.log(`The order ${chalk_1.default.bold(order.getOrderNumber())} contains the following products:`);
                let productsToPrepare = [];
                let productIndex = 0;
                order.getEntries().forEach((val, key) => {
                    productIndex++;
                    productsToPrepare.push({ name: val.product.getName(), quantity: val.quantity, ingredientNames: val.product.getRecipe().getIngredientList().map((i) => i.name) });
                });
                var table = new cli_table3_1.default({
                    head: [chalk_1.default.bold.white('Name'), chalk_1.default.bold.white('Quantity'), chalk_1.default.bold.white('Ingredients')],
                });
                table.push(...(0, initializationHelpers_1.formatArrayForTable)(productsToPrepare));
                console.log("\n");
                console.log(table.toString());
                console.log("\n");
            }
        }
    }, deafaultOrderQueueConfig_1.TIME_INTERVAL_FOR_ORDER_QUEUE);
}
function initCompletedOrderQueue() {
    const completedOrderQueue = new CompletedOrderQueue_1.CompletedOrderQueue();
    console.log("Completed Order Queue created successfully", "\n");
    return completedOrderQueue;
}
