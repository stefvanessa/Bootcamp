import {
    initChefPool, initNewOrderQueue, kitchenToolsFactory,
    initCompletedOrderQueue, initNewOrderQueueActivity, createDefaultAmountOfSlicers,
    createDefaultAmountOfMixers, createDefaultAmountOfGrills, createDefaultAmountOfStoves
} from "./src/initializations/initialization"
import { ITool } from "./src/interfaces/interfaces"
import { INTERVAL_FOR_ADDING_CHEFS } from "./src/config/defaultChefPoolConfig"
import { Register } from "./src/bzl/Register"
import { Monitor } from "./src/bzl"
import { writeFile } from 'fs/promises';
import { FLOW_TIME_INTERVAL } from "./src/config/config"

function startFlow(){
    const chefPool = initChefPool()
    const newOrderQueue = initNewOrderQueue()
    const completedOrderQueue = initCompletedOrderQueue()
    const slicerArray: ITool[] = createDefaultAmountOfSlicers();
    const mixerArray: ITool[] = createDefaultAmountOfMixers();
    const grillArray: ITool[] = createDefaultAmountOfGrills();
    const stoveArray: ITool[] = createDefaultAmountOfStoves();
    initNewOrderQueueActivity(newOrderQueue)
    const register = new Register();
    const monitor = new Monitor("monitor-stats")

    writeFile("./monitor/stats.txt", '')
    monitor.collect(5000, register.aggregate, ["Chef", "Tools", "Storages", "ChefPool", "NewOrderQueue", "CompletedOrderQueue"])
    monitor.write("./monitor/stats.txt")

    setInterval(() => {
        chefPool.fillChefPool(INTERVAL_FOR_ADDING_CHEFS)
        const chef = chefPool.chooseIdleChef()
        chef?.prepareOrder(kitchenToolsFactory, newOrderQueue, completedOrderQueue)
    }, FLOW_TIME_INTERVAL)
}
startFlow()