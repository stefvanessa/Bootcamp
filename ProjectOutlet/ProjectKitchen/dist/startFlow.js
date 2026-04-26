"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const initialization_1 = require("./src/initializations/initialization");
const defaultChefPoolConfig_1 = require("./src/config/defaultChefPoolConfig");
const Register_1 = require("./src/bzl/Register");
const bzl_1 = require("./src/bzl");
const promises_1 = require("fs/promises");
const config_1 = require("./src/config/config");
function startFlow() {
    const chefPool = (0, initialization_1.initChefPool)();
    const newOrderQueue = (0, initialization_1.initNewOrderQueue)();
    const completedOrderQueue = (0, initialization_1.initCompletedOrderQueue)();
    const slicerArray = (0, initialization_1.createDefaultAmountOfSlicers)();
    const mixerArray = (0, initialization_1.createDefaultAmountOfMixers)();
    const grillArray = (0, initialization_1.createDefaultAmountOfGrills)();
    const stoveArray = (0, initialization_1.createDefaultAmountOfStoves)();
    (0, initialization_1.initNewOrderQueueActivity)(newOrderQueue);
    const register = new Register_1.Register();
    const monitor = new bzl_1.Monitor("monitor-stats");
    (0, promises_1.writeFile)("./monitor/stats.txt", '');
    monitor.collect(5000, register.aggregate, ["Chef", "Tools", "Storages", "ChefPool", "NewOrderQueue", "CompletedOrderQueue"]);
    monitor.write("./monitor/stats.txt");
    setInterval(() => {
        chefPool.fillChefPool(defaultChefPoolConfig_1.INTERVAL_FOR_ADDING_CHEFS);
        const chef = chefPool.chooseIdleChef();
        chef?.prepareOrder(initialization_1.kitchenToolsFactory, newOrderQueue, completedOrderQueue);
    }, config_1.FLOW_TIME_INTERVAL);
}
startFlow();
