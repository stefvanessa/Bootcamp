import chalk from "chalk";
import Table from 'cli-table3';
import { names, uniqueNamesGenerator } from "unique-names-generator";
import { ChefPool, Storage, Order, NewOrderQueue, Product, Recipe, KitchenTools, Chef, Provisioner} from "../bzl"
import { CompletedOrderQueue } from "../bzl/CompletedOrderQueue";
import { MAX_ORDERS_NUMBER, MIN_ORDERS_NUMBER, TIME_INTERVAL_FOR_ORDER_QUEUE } from "../config/deafaultOrderQueueConfig";
import { MAX_CHEFS_NUMBER, MIN_CHEFS_NUMBER } from "../config/defaultChefPoolConfig"
import { DEFAULT_CLIENT_ID, MAX_PRODUCT_ENTRIES, MIN_PRODUCT_ENTRIES, ORDER_DEFAULT_TTL, ORDER_TTL } from "../config/defaultOrderConfig";
import { MAX_PRODUCT_QUANTITY, MIN_PRODUCT_QUANTITY } from "../config/defaultProductConfig";
import { DEFAULT_RECIPES } from "../config/defaultProducts";
import { OrderStatusEnum, StorageVariations, ToolVariations } from "../enums/enums";
import { ITool } from "../interfaces/interfaces";
import { nrOfGrills, nrOfMixers, nrOfSlicers, nrOfStoves } from "../config/defaultToolConfig";
import { chooseRandomChefColor } from "../helper/ChefHelpers";
import { formatArrayForTable, pickRandomNumberBetweenInterval } from "../helper/initializationHelpers";
import { CHEF_ADDED } from "../infoMessages/chefPoolMessages";

export const kitchenToolsFactory = new KitchenTools();

export function createDefaultAmountOfSlicers(): ITool[] {
    const slicerArray: ITool[] = [];
    for(let i = 1; i <= nrOfSlicers; i++){
        const slicer = kitchenToolsFactory.createTool(ToolVariations.slicer, `Slicer ${i}`);
        slicerArray.push(slicer);
    }
    console.log(`There are ${nrOfSlicers} slicers available.`)
    return slicerArray;
}
export function createDefaultAmountOfMixers(): ITool[] {
    const mixerArray: ITool[] = [];
    for(let i = 1; i <= nrOfMixers; i++){
        const mixer = kitchenToolsFactory.createTool(ToolVariations.mixer, `Mixer ${i}`);
        mixerArray.push(mixer);
    }
    console.log(`There are ${nrOfMixers} mixers available.`)
    return mixerArray;
}
export function createDefaultAmountOfGrills(): ITool[] {
    const grillArray: ITool[] =[];
    for(let i = 1; i <= nrOfGrills; i++){
        const grill = kitchenToolsFactory.createTool(ToolVariations.grill, `Grill ${i}`);
        grillArray.push(grill);
    }
    console.log(`There are ${nrOfGrills} grills available.`)
    return grillArray;
}
export function createDefaultAmountOfStoves(): ITool[] {
    const stoveArray: ITool[] = [];
    for(let i = 1; i <= nrOfStoves; i++){
        const stove = kitchenToolsFactory.createTool(ToolVariations.stove, `Stove ${i}`);
        stoveArray.push(stove);
    }
    console.log(`There are ${nrOfStoves} stoves available.`, "\n")
    return stoveArray;
}

const storageFactory = new Storage();
const provisioner =  new Provisioner();

export const rawStorage = storageFactory.createStorage(StorageVariations.raw);
export const meatStorage = storageFactory.createStorage(StorageVariations.meat);

provisioner.startCheckingStorage(rawStorage, "raw");
provisioner.startCheckingStorage(meatStorage, "meat");

export function initChefPool(){
        const chefPool = new ChefPool(MIN_CHEFS_NUMBER, MAX_CHEFS_NUMBER)
        console.log(`Chef Pool created successfully with a minimum of `, chalk.bold(`${MIN_CHEFS_NUMBER}`), ` and a maximum of `, chalk.bold(`${MAX_CHEFS_NUMBER}`), " allowed chefs.")
        for(let i = 0; i < MIN_CHEFS_NUMBER; i++){
            const randomName = uniqueNamesGenerator({ dictionaries: [names] });
            const randomColor = chooseRandomChefColor()
            const message = chefPool.addChefs(new Chef(randomName, randomColor))
            if(message === CHEF_ADDED){
                console.log(chalk.hex(randomColor)(`Chef ${randomName} was added to the chef pool.`))
            }
            ChefPool.nrOfIdleChefs ++;
            ChefPool.nrOfChefs ++;
        }
        return chefPool
}

export function initRandomOrder(){
    const order = new Order(DEFAULT_CLIENT_ID)
    const defaultRecipiesFirstIndex =  0
    const defaultRecipiesLastIndex =  DEFAULT_RECIPES.length - 1
    
    // Chooses a number from the [MIN_PRODUCT_NUMBER, MAX_PRODUCT_NUMBER] interval - includes MIN_PRODUCT_NUMBER and MAX_PRODUCT_NUMBER
    const numberOfProducts = pickRandomNumberBetweenInterval(MIN_PRODUCT_ENTRIES, MAX_PRODUCT_ENTRIES)

    // Makes an order by choosing random recipies
    for(let i = 0; i < numberOfProducts; i++){
        const recipeIndex = pickRandomNumberBetweenInterval(defaultRecipiesFirstIndex, defaultRecipiesLastIndex)
        const recipe = new Recipe(DEFAULT_RECIPES[recipeIndex].productName, DEFAULT_RECIPES[recipeIndex].ingredientList)
        const product = new Product(recipe)
        const randomProductQuantity = pickRandomNumberBetweenInterval(MIN_PRODUCT_QUANTITY, MAX_PRODUCT_QUANTITY)
        order.addEntry(product, randomProductQuantity)
    }
    return order
}

export function initNewOrderQueue(){
    const newOrderQueue = new NewOrderQueue()
    console.log("\n" + `Order Queue created successfully with a minimum of `, chalk.bold(`${MIN_ORDERS_NUMBER}`), ` and a maximum of `, chalk.bold(`${MAX_ORDERS_NUMBER}`), " allowed orders.")
    console.log(`An order can have a minimum of `, chalk.bold(`${MIN_PRODUCT_ENTRIES}`), ` and a maximum of `, chalk.bold(`${MAX_PRODUCT_ENTRIES}`), " allowed products.")
    console.log(`Each order will expire after`, chalk.bold(`${ORDER_TTL / 1000}`), "seconds.", "\n");
    return newOrderQueue
}

export function initNewOrderQueueActivity(newOrderQueue: NewOrderQueue){
    setInterval(() => {
        if(newOrderQueue.getCount() < MAX_ORDERS_NUMBER){
            const order = initRandomOrder()
            newOrderQueue.enqueue(order)
            NewOrderQueue.nrOfNewOrders ++;
            NewOrderQueue.nrOfOrders ++;
            console.log("\n" + `Order with number`, chalk.bold(order.getOrderNumber()), `was created and added to the Order Queue.`);
            if(order.getExtendedEntries().size === 0){
                console.log(`The order ${chalk.bold(order.getOrderNumber())} does not contain any products, the order will be abandoned.`, "\n");
                order.setOrderStatus(OrderStatusEnum.abandoned)
            }
            else{
                console.log(`The order ${chalk.bold(order.getOrderNumber())} contains the following products:`);
                let productsToPrepare: {name:string, quantity: number, ingredientNames: string[]}[] = [];
                let productIndex = 0;
                order.getEntries().forEach((val, key)=>{
                    productIndex++;
                    productsToPrepare.push({name: val.product.getName(), quantity: val.quantity, ingredientNames: val.product.getRecipe().getIngredientList().map((i) => i.name)});
                })

                var table = new Table({
                    head: [chalk.bold.white('Name'), chalk.bold.white('Quantity'), chalk.bold.white('Ingredients')],
                });

                table.push(
                    ...formatArrayForTable(productsToPrepare)
                );

                console.log("\n")
                console.log(table.toString());
                console.log("\n")
            }
        }
    }, TIME_INTERVAL_FOR_ORDER_QUEUE)
}

export function initCompletedOrderQueue(){
    const completedOrderQueue = new CompletedOrderQueue();
    console.log("Completed Order Queue created successfully", "\n");
    return completedOrderQueue;
}
