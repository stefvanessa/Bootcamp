"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Chef = void 0;
const uuid_1 = require("uuid");
const chalk_1 = __importDefault(require("chalk"));
const enums_1 = require("../enums/enums");
const defaultChefConfig_1 = require("../config/defaultChefConfig");
const _1 = require("./");
const initialization_1 = require("../initializations/initialization");
const chefErrorMessages_1 = require("../errorMessages/chefErrorMessages");
const defaultProducts_1 = require("../config/defaultProducts");
const CompletedOrderQueue_1 = require("./CompletedOrderQueue");
const config_1 = require("../config/config");
const monitor_1 = require("../../monitor/monitor");
class Chef {
    chefID;
    chefName;
    chefColor;
    chefState;
    maximumIncompleteProductNumber = defaultChefConfig_1.MAXIMUM_INCOMPLETE_PRODUCT_NUMBER;
    order = null;
    blocked = false;
    ingredients = new Map();
    completedIngredients = new Map();
    wasErrorUsingTheTools = false;
    static nrOfCompletedOrders = 0;
    static nrOfInProgressOrders = 0;
    static nrOfChefExpiredOrders = 0;
    static nrOfIncompleteProducts = 0;
    static nrOfDoneProducts = 0;
    constructor(chefName, chefColor) {
        this.chefID = (0, uuid_1.v4)();
        this.chefState = enums_1.ChefStateEnum.idle;
        this.chefName = chefName;
        this.chefColor = chefColor;
        monitor_1.monitoringMethods.set(Chef.name, this.getStats);
    }
    /**
     * Chooses a new order from the order queue, prepares it and delivers it
     * @param NewOrderQueue The order queue from where to choose the order
     * @param CompleteOrderQueue The order queue for all the orders that were prepared by the chef
     * @remarks If an order will be failed it will still be added to the CompleteOrderQueue
     *
     * @returns {Promise<void>} A promise that when it will be resolved, the order will be assambled and delivered
     * @throws If an error accured while preparing the order
     */
    async prepareOrder(kitchenTools, newOrderQueue, completeOrderQueue) {
        this.chefState = enums_1.ChefStateEnum.searching;
        this.order = this.getNewOrder(newOrderQueue);
        this.wasErrorUsingTheTools = false;
        if (this.order === null) {
            this.chefState = enums_1.ChefStateEnum.idle;
            console.log(`${chalk_1.default.hex(this.chefColor).white(`Chef  ${this.chefName}`)} didn't find an order`, "\n");
            return;
        }
        this.chefState = enums_1.ChefStateEnum.busy;
        this.order.setOrderStatus(enums_1.OrderStatusEnum.inProgress);
        _1.ChefPool.nrOfBusyChefs++;
        _1.ChefPool.nrOfIdleChefs--;
        Chef.nrOfInProgressOrders++;
        console.log(chalk_1.default.hex(this.chefColor).bold(`Chef ${this.chefName} took the order with the number ${this.order.getOrderNumber()}`));
        console.log(`${chalk_1.default.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} starts preparing the order...`);
        let inProgressProducts = [];
        let product = this.getProductByState(enums_1.ProductStateEnum.new);
        while (product && this.wasErrorUsingTheTools === false) {
            if (this.wasErrorUsingTheTools) {
                throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
            }
            console.log(`${chalk_1.default.hex(this.chefColor).bold("\n" + `Chef  ${this.chefName}`)} starts preparing the product ${chalk_1.default.bold(product.getName())}...`);
            const promise = this.prepareProduct(product, kitchenTools);
            inProgressProducts.push(promise);
            if (this.wasErrorUsingTheTools) {
                throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
            }
            if (inProgressProducts.length === this.maximumIncompleteProductNumber) {
                await Promise.all(inProgressProducts).then(() => { inProgressProducts = []; }).catch((err) => {
                    if (err === chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`Some ingredients couldn't be taken from the storage. The ingredients that were taken will be added back.`));
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} was abandoned.`));
                        CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
                    }
                    else if (err === chefErrorMessages_1.RACIPE_NOT_VALID) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} does not contain valid ingredients. It was abandoned.`));
                        this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                        CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
                    }
                    else if (err === chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The tools were not used properly on and the order ${this.order?.getOrderNumber()}. It was abandoned.`));
                        this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                        CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
                    }
                    else if (err === chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order expired while using the tools so all the products will be abandoned and the ingredients that were not used will be returned to the storage.`));
                        this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                        _1.NewOrderQueue.nrOfExpiredOrders++;
                    }
                    else if (err === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} expired and the undone ingredients will be added back into the storage`));
                        Chef.nrOfChefExpiredOrders++;
                    }
                    else {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} couldn't be assambled because some products were not done.`));
                        this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                        CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
                    }
                    this.wasErrorUsingTheTools = true;
                    this.blocked = false;
                    this.order = null;
                    this.chefState = enums_1.ChefStateEnum.idle;
                    return;
                });
            }
            if (this.wasErrorUsingTheTools) {
                break;
            }
            else {
                product = this.getProductByState(enums_1.ProductStateEnum.new);
            }
        }
        if (this.wasErrorUsingTheTools) {
            _1.NewOrderQueue.nrOfNewOrders--;
            _1.ChefPool.nrOfBusyChefs--;
            _1.ChefPool.nrOfIdleChefs++;
            Chef.nrOfInProgressOrders--;
            this.order = null;
            this.chefState = enums_1.ChefStateEnum.idle;
            return;
        }
        ;
        return Promise.all(inProgressProducts).then(() => {
            if (this.wasErrorUsingTheTools) {
                return;
            }
            if (this.order) {
                try {
                    this.assambleOrder(this.order);
                    this.deliverOrder(this.order, completeOrderQueue);
                    _1.ChefPool.nrOfBusyChefs--;
                    _1.ChefPool.nrOfIdleChefs++;
                    Chef.nrOfCompletedOrders++;
                    Chef.nrOfInProgressOrders--;
                    _1.NewOrderQueue.nrOfNewOrders--;
                    CompletedOrderQueue_1.CompletedOrderQueue.nrOfCompletedOrders++;
                }
                catch (err) {
                    ///console.log(err.message)
                    if (err.message === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order.getOrderNumber()} expired and the undone ingredients were added back into the storage.`));
                        Chef.nrOfChefExpiredOrders++;
                    }
                    else if (err.message === chefErrorMessages_1.ORDER_IS_ABANDONED) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order.getOrderNumber()} couldn't be assambled because some products were not done.`));
                        console.log(`The order ${this.order.getOrderNumber()} will be abandoned.`);
                        this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                        CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
                    }
                    else if (err.message === chefErrorMessages_1.ORDER_IS_NEW) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order.getOrderNumber()} couldn't be assambled because the order is new.`));
                        console.log(`The order ${this.order.getOrderNumber()} will be abandoned.`);
                    }
                    else if (err.message === chefErrorMessages_1.ORDER_CANNOT_BE_DELIVERED) {
                        console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order.getOrderNumber()} couldn't be delivered.`));
                    }
                    _1.ChefPool.nrOfBusyChefs--;
                    _1.ChefPool.nrOfIdleChefs++;
                    Chef.nrOfInProgressOrders--;
                    _1.NewOrderQueue.nrOfNewOrders--;
                    this.order = null;
                    this.chefState = enums_1.ChefStateEnum.idle;
                    return;
                }
            }
            else {
                this.order = null;
                this.chefState = enums_1.ChefStateEnum.idle;
                throw new Error(chefErrorMessages_1.ORDER_IS_NULL);
            }
        }).catch((err) => {
            if (err === chefErrorMessages_1.RACIPE_NOT_VALID) {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} does not contain valid ingredients. It was abandoned.`));
                this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
            }
            else if (err === chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE) {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`Some ingredients couldn't be taken from the storage. The ingredients that were taken will be added back.`));
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} was abandoned.`));
                CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
            }
            else if (err === chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY) {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The tools were not used properly on and the order ${this.order?.getOrderNumber()}. It was abandoned.`));
                this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
            }
            else if (err === chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED) {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order expired while using the tools so all the products will be abandoned and the ingredients that were not used will be returned to the storage.`));
                _1.NewOrderQueue.nrOfExpiredOrders++;
            }
            else if (err === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} expired and the undone ingredients will be added back into the storage`));
                Chef.nrOfChefExpiredOrders++;
            }
            else {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The order ${this.order?.getOrderNumber()} couldn't be assambled because some products were not done.`));
                this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
                CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
            }
            this.blocked = false;
            this.wasErrorUsingTheTools = true;
            _1.ChefPool.nrOfBusyChefs--;
            _1.ChefPool.nrOfIdleChefs++;
            Chef.nrOfInProgressOrders--;
            _1.NewOrderQueue.nrOfNewOrders--;
            this.order = null;
            this.chefState = enums_1.ChefStateEnum.idle;
            return;
        });
    }
    /**
     * Gets the first new order from a given queue of orders
     * @param {NewOrderQueue} NewOrderQueue The queue of orders
     * @returns {order} If a new order was found
     * @returns {false} If no new order has been found
     * @remarks This method mutates the newOrderQueue by dequeuing, with removes the first order from the order queue
     */
    getNewOrder(newOrderQueue) {
        while (this.order === null) {
            const order = newOrderQueue.dequeue();
            if (!order) {
                return null; // queue is empty
            }
            if (order.getOrderStatus() === enums_1.OrderStatusEnum.new) {
                this.order = order;
                this.order.setExtendedEntries();
                return order;
            }
            else if (order.getOrderStatus() === enums_1.OrderStatusEnum.expired) {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR).bold(`Order ${order.getOrderNumber()} expired. It will be removed from the order queue.`, "\n"));
                _1.NewOrderQueue.nrOfExpiredOrders++;
                _1.NewOrderQueue.nrOfOrders--;
                _1.NewOrderQueue.nrOfNewOrders--;
            }
            else if (order.getOrderStatus() === enums_1.OrderStatusEnum.abandoned) {
                console.log(chalk_1.default.hex(config_1.ERROR_COLOR).bold(`Order ${order.getOrderNumber()} was abandoned due to lack of products. It will be removed from the order queue.`, "\n"));
                _1.NewOrderQueue.nrOfNewOrders--;
                _1.NewOrderQueue.nrOfOrders--;
                CompletedOrderQueue_1.CompletedOrderQueue.nrOfAbandonedOrders++;
            }
        }
        return this.order;
    }
    /**
     * @returns The ID of the chef
     */
    getChefID() {
        return this.chefID;
    }
    getChefName() {
        return this.chefName;
    }
    /**
     * @returns The state of the chef
     */
    getChefState() {
        return this.chefState;
    }
    /**
     * @returns an object containing the values of the members that monitor statistics
     */
    getStats() {
        return {
            nrOfCompletedOrders: Chef.nrOfCompletedOrders,
            nrOfChefExpiredOrders: Chef.nrOfChefExpiredOrders,
            nrOfInProgressOrders: Chef.nrOfInProgressOrders,
            nrOfDoneProducts: Chef.nrOfDoneProducts
        };
    }
    /**
     * Takes all the ingredients for a given product and prepares them
     * @param product The product
     * @param kitchenTools The instance of the KitchenTools class that holds all the tools
     * @returns {Promise<void>} A promise that when it will be resolved, the product will be assambled
     * @remarks If an error occures the product will be abandoned
     */
    async prepareProduct(product, kitchenTools) {
        const isOrderValid = this.validateOrder();
        if (isOrderValid === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
            product.setProductState(enums_1.ProductStateEnum.abandoned);
            return;
        }
        if (isOrderValid === chefErrorMessages_1.ORDER_IS_ABANDONED) {
            product.setProductState(enums_1.ProductStateEnum.abandoned);
            return;
        }
        if (this.validateRecipe(product) === false) {
            product.setProductState(enums_1.ProductStateEnum.abandoned);
            throw new Error(chefErrorMessages_1.RACIPE_NOT_VALID);
        }
        let matchingIngredients = [];
        this.takeIngredientsFromRecipe(product);
        let ingredient = this.getIngredientByState(enums_1.IngredientState.new);
        product.setProductState(enums_1.ProductStateEnum.inProgress);
        const unprocessedIngredientsInTools = [];
        while (ingredient && this.wasErrorUsingTheTools === false) {
            matchingIngredients = this.getMatchingIngredients(ingredient);
            const ingredientNames = matchingIngredients.map((i) => i.name);
            const ingredientQuantities = matchingIngredients.map((i) => i.quantity);
            const firstMatchingIngredient = matchingIngredients[0];
            // if(firstMatchingIngredient.tool === ToolVariations.none){
            //     matchingIngredients.forEach((i) => i.state = IngredientState.done)
            //             console.log(`${chalk.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} takes the following ingredients from storage: ${chalk.bold(ingredientNames.join(", "))}, with the following quantities: ${chalk.bold(ingredientQuantities.join(", "))}...`)
            //     console.log(chalk.hex(this.chefColor)(`The following ingredients don't need to be put in any tools: ${ingredientNames.join(", ")}`))
            // }
            // else{
            matchingIngredients.forEach((i) => i.state = enums_1.IngredientState.inProgress);
            const prepPromise = this.prepareIngredients(matchingIngredients, kitchenTools);
            unprocessedIngredientsInTools.push(prepPromise);
            // }
            ingredient = this.getIngredientByState(enums_1.IngredientState.new);
        }
        return Promise.all(unprocessedIngredientsInTools).then(() => {
            console.log(chalk_1.default.hex(this.chefColor)(`Chef ${this.chefName} assambles the product ${product.getName()}...`));
            this.assambleProduct(product.getProductID());
            Chef.nrOfDoneProducts++;
            console.log(chalk_1.default.hex(this.chefColor)(`The product ${product.getName()} is done.`));
        }).catch((err) => {
            product.setProductState(enums_1.ProductStateEnum.abandoned);
            if (err === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
                throw err;
            }
            if (err === chefErrorMessages_1.ORDER_IS_ABANDONED) {
                throw err;
            }
            if (this.wasErrorUsingTheTools === false) {
                if (err === chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY) {
                    console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`The product ${product.getName()} will be abandoned because the tools were not used properly on it's ingredients.`));
                    throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY;
                }
                if (err === chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED) {
                    product.setProductState(enums_1.ProductStateEnum.abandoned);
                    console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`Order ${this.order?.getOrderNumber()} expired while using the tools for the product ${product.getName()}.`));
                    throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
                }
                if (err === chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE) {
                    product.setProductState(enums_1.ProductStateEnum.abandoned);
                    throw chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE;
                }
            }
            else {
                throw err;
            }
        });
    }
    /**
     * Prepares the ingredients from a given array of matching ingredinets
     * @param ingredients The ingredients that match (use the same tool and have the same final name)
     * @param kitchenTools The instance of the KitchenTools class that holds all the tools
     * @returns {Promise<void>} A promise that when it will be resolved, the ingredients will be assambled and
     * the resulted ingredients will be pushed to the productsWithCompletedIngredients map, the key being the ID of the ingredients
     * @remarks If an error occurs the product will be abandoned
     */
    async prepareIngredients(ingredients, kitchenTools) {
        const isOrderValid = this.validateOrder();
        if (this.wasErrorUsingTheTools === true) {
            throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
        }
        if (isOrderValid === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
            throw chefErrorMessages_1.ORDER_HAS_EXPIRED;
        }
        if (isOrderValid === chefErrorMessages_1.ORDER_IS_ABANDONED) {
            throw chefErrorMessages_1.ORDER_IS_ABANDONED;
        }
        let ingredientsTakenFromStorage = [];
        let firstIngredient = ingredients[0];
        const ingredientNames = ingredients.map((i) => i.name);
        const ingredientQuantities = ingredients.map((i) => i.quantity);
        //console.log(`${chalk.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} takes the following ingredients from storage: ${chalk.bold(ingredientNames.join(", "))}, with the following quantities: ${chalk.bold(ingredientQuantities.join(", "))}...`)
        for (let ingredient of ingredients) {
            // try{
            //     await this.takeIngredientFromStorage(ingredient)
            //     if(this.wasErrorUsingTheTools){
            //          throw ERROR_TAKING_FROM_STORAGE
            //     }
            // }
            // catch(err){
            //     errorWhileTakingIngredients = true
            //     this.wasErrorUsingTheTools = true
            // }
            // // promise.catch((err) => {  console.log("BUNA"); errorWhileTakingIngredients = true })
            ingredientsTakenFromStorage.push(this.takeIngredientFromStorage(ingredient));
        }
        // try{
        //     if(errorWhileTakingIngredients){
        //         throw ERROR_TAKING_FROM_STORAGE
        //     }
        //     if(this.wasErrorUsingTheTools){
        //         throw ERROR_TAKING_FROM_STORAGE
        //     }
        //     while(this.blocked){
        //         await new Promise((res) => setTimeout(res, 100))
        //     }
        //     if(firstIngredient.tool === ToolVariations.none){
        //         ingredients.forEach((i) => {
        //             console.log(chalk.hex(this.chefColor)(`Ingredient ${i.name} is done - it does not need any tool.`))
        //             i.state = IngredientState.done
        //         })
        //         return
        //     }
        //     else if(kitchenTools.getToolType(firstIngredient.tool) === ToolType.blocking){
        //         if(this.wasErrorUsingTheTools){
        //             throw TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED
        //         }
        //         this.blocked = true;
        //         return this.useTool(ingredients, firstIngredient.tool, kitchenTools).then(() => {
        //             if(this.wasErrorUsingTheTools === true){
        //                 throw TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED
        //             }
        //             ingredients.forEach((i) => {
        //                 console.log(chalk.hex(this.chefColor)(`Ingredient ${i.name} is done.`))
        //             })
        //             this.blocked = false
        //         })
        //     }
        //     else{
        //         return this.useTool(ingredients, firstIngredient.tool, kitchenTools).then(() => {
        //             if(this.wasErrorUsingTheTools === true){
        //                 throw TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED
        //             }
        //             ingredients.forEach((i) => {
        //                 console.log(chalk.hex(this.chefColor)(`Ingredient ${i.name} is done.`))
        //             })
        //         })
        //     }
        // }
        // catch(err){
        //     this.order?.setOrderStatus(OrderStatusEnum.abandoned)
        //     if(this.wasErrorUsingTheTools === false){
        //         console.log(chalk.hex(ERROR_COLOR)(`Chef ${chalk.bold(this.chefName)} couldn't use the tools properly on the following ingredients: ${chalk.bold(ingredientNames.join(", "))}.`));
        //     }
        //     ingredients.forEach((i) => this.addIngredientInStorage(i))
        //     throw TOOLS_NOT_USED_PROPERLY;
        // }
        return Promise.all(ingredientsTakenFromStorage).then(async () => {
            while (this.blocked) {
                await new Promise((res) => setTimeout(res, 100));
            }
            if (firstIngredient.tool === enums_1.ToolVariations.none) {
                ingredients.forEach((i) => {
                    if (this.wasErrorUsingTheTools === true) {
                        throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
                    }
                    console.log(chalk_1.default.hex(this.chefColor)(`Ingredient ${i.name} is done - it does not need any tool.`));
                    i.state = enums_1.IngredientState.done;
                });
                return;
            }
            else if (kitchenTools.getToolType(firstIngredient.tool) === enums_1.ToolType.blocking) {
                if (this.wasErrorUsingTheTools === true) {
                    throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
                }
                this.blocked = true;
                return this.useTool(ingredients, firstIngredient.tool, kitchenTools).then(() => {
                    if (this.wasErrorUsingTheTools === true) {
                        throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
                    }
                    ingredients.forEach((i) => {
                        console.log(chalk_1.default.hex(this.chefColor)(`Ingredient ${i.name} is done.`));
                    });
                    this.blocked = false;
                });
            }
            else {
                return this.useTool(ingredients, firstIngredient.tool, kitchenTools).then(() => {
                    if (this.wasErrorUsingTheTools === true) {
                        throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
                    }
                    ingredients.forEach((i) => {
                        console.log(chalk_1.default.hex(this.chefColor)(`Ingredient ${i.name} is done.`));
                    });
                });
            }
        }).catch((err) => {
            this.order?.setOrderStatus(enums_1.OrderStatusEnum.abandoned);
            ingredients.forEach((i) => this.addIngredientInStorage(i));
            if (err === chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE) {
                throw chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE;
            }
            else if (err === chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED) {
                throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
            }
            else {
                if (this.wasErrorUsingTheTools === false) {
                    console.log(chalk_1.default.hex(config_1.ERROR_COLOR)(`Chef ${chalk_1.default.bold(this.chefName)} couldn't use the tools properly on the following ingredients: ${chalk_1.default.bold(ingredientNames.join(", "))}.`));
                }
                throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY;
            }
        });
    }
    /**
     * Gets the first product from the order that matches the given state
     * @param productState The state
     * @returns {Product} The product
     * @returns {null} If there are no products in the order that mathes the provided state
     */
    getProductByState(productState) {
        const products = this.order?.getExtendedEntries();
        if (products) {
            for (let [key, val] of products) {
                const product = val.find((p) => p.getProductState() === productState);
                if (product) {
                    return product;
                }
            }
            return null;
        }
        else {
            return null;
        }
    }
    /**
     * Extracts all the ingredients from the recipe, and adds them into the ingredients map,
     * the key being the product ID for the ingredients
     * @param product The product
     *
     */
    takeIngredientsFromRecipe(product) {
        const ingredientArray = [];
        product.getRecipe().getIngredientList().forEach((i) => {
            ingredientArray.push({ ...i, productID: product.getProductID(), state: enums_1.IngredientState.new });
        });
        this.ingredients.set(product.getProductID(), ingredientArray);
    }
    /**
     * Gets the first ingredient from the order that matches the given state, only from a product that is in progress
     * @param ingredientState The state
     * @returns {IngredientType} An object that represents the first ingredient that matches the provided state
     * @returns {null} If there are no ingredients in the order that matches the provided state
     */
    getIngredientByState(ingredientState) {
        for (let [key, val] of this.ingredients) {
            let ingredient = val.find((i) => i.state === ingredientState);
            if (ingredient) {
                return ingredient;
            }
        }
        return null;
    }
    /**
     * Searches through the product of a given ingredient for all the ingredients that have the same final name, and
     * unse the same tool.
     * @param ingredient The ingredient
     * @returns {IngredientType[]} An array af all the matching ingredients, including the provided ingredient
     * @returns {null} Null if the product of the ingredient is not in progress or
     * does ot exists in the onGoingProducts array.
     */
    getMatchingIngredients(ingredient) {
        let matchingIngredients = undefined;
        for (let [key, val] of this.ingredients) {
            if (key === ingredient.productID) {
                matchingIngredients = this.ingredients.get(key)?.filter((i) => i.finalIngredientName === ingredient.finalIngredientName
                    && ingredient.tool === ingredient.tool);
            }
        }
        return matchingIngredients ? matchingIngredients : [ingredient];
    }
    addIngredientInStorage(ingredient) {
        if (ingredient.ingredientNature === enums_1.IngredientVariations.raw) {
            initialization_1.rawStorage.addEntry(ingredient);
        }
        else {
            initialization_1.meatStorage.addEntry(ingredient);
        }
    }
    addCompletedIngredientsInStorage(ingredients) {
        ingredients.forEach((i) => {
            if (i.state === enums_1.IngredientState.inProgress) {
                i.state = enums_1.IngredientState.abandoned;
                this.addIngredientInStorage(i);
            }
        });
    }
    /**
     * Gets the ingredients from the storage. If the ingredient is not a valid ingredient, the state of the product will
     * be set to abandoned and the rest of the ingredients from this product will not be processed anymore
     * @param {IngredientType} ingredient The ingredient that have to be received
     * @remarks The ingredient's status will be set to 'In progress' after it will be taken from the storage
     */
    async takeIngredientFromStorage(ingredient) {
        // if(ingredient.ingredientNature === IngredientVariations.raw){
        // return await rawStorage.takeFromStorage(ingredient.name, ingredient.quantity).then((r) => {
        //     ingredient.state = IngredientState.takenFromTheStorage
        //     console.log(`${chalk.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} took the ingredient ${chalk.bold(ingredient.name)} from storage.`)
        // }).catch((err) => {
        //     console.log(`${chalk.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} couldn't take the ingredient ${chalk.bold(ingredient.name)} from storage because the quantity is not valid.`);
        //     throw ERROR_TAKING_FROM_STORAGE
        // })
        //     try{
        //         await rawStorage.takeFromStorage(ingredient.name, ingredient.quantity)
        //         ingredient.state = IngredientState.takenFromTheStorage
        //         console.log(`${chalk.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} took the ingredient ${chalk.bold(ingredient.name)} from storage.`)
        //     }
        // }
        // else{
        //     return await meatStorage.takeFromStorage(ingredient.name, ingredient.quantity).then((r) => {
        //         ingredient.state = IngredientState.takenFromTheStorage
        //         console.log(`${chalk.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} took the ingredient ${chalk.bold(ingredient.name)} from storage.`)
        //     }).catch((err) => {
        //         console.log(`${chalk.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} couldn't take the ingredient ${chalk.bold(ingredient.name)} from storage because the quantity is not valid.`);
        //         throw ERROR_TAKING_FROM_STORAGE 
        //     })
        // }
        try {
            if (ingredient.ingredientNature === enums_1.IngredientVariations.raw) {
                await initialization_1.rawStorage.takeFromStorage(ingredient.name, ingredient.quantity);
                if (this.wasErrorUsingTheTools) {
                    throw chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE;
                }
                ingredient.state = enums_1.IngredientState.takenFromTheStorage;
                console.log(`${chalk_1.default.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} took ${chalk_1.default.bold(ingredient.quantity)} grams of the ingredient ${chalk_1.default.bold(ingredient.name)} from the raw storage.`);
            }
            else {
                await initialization_1.meatStorage.takeFromStorage(ingredient.name, ingredient.quantity);
                if (this.wasErrorUsingTheTools) {
                    throw chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE;
                }
                ingredient.state = enums_1.IngredientState.takenFromTheStorage;
                console.log(`${chalk_1.default.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} took ${chalk_1.default.bold(ingredient.quantity)} grams of the ingredient ${chalk_1.default.bold(ingredient.name)} from the meat storage.`);
            }
        }
        catch (err) {
            if (this.wasErrorUsingTheTools) {
                throw chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE;
            }
            console.log(`${chalk_1.default.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} couldn't take the ingredient ${chalk_1.default.bold(ingredient.name)} from storage because the quantity is not valid.`);
            throw chefErrorMessages_1.ERROR_TAKING_FROM_STORAGE;
        }
    }
    /**
     * Uses the tools on a given list of ingredients that share the same tool.
     * @param matchingIngredients The list of ingredients, that have the same tool
     * @param toolIdentifier The value of the tool enum that should be used between all the ingredients
     * @param kitchenTools Instance of the KitchenTools class, where all the instances of the tools are found
     * @returns {Promise<void>} If the tools worked on the ingredients, and the provided ingredients now have their state set to done
     * @throws If the ingredients don't match with the toolIdentifier
     * @throws If there was a problem when using the tool and the provided tools are not done
     * @throws If the ingredients returned from the tools is not valid - does not have it s state
     * set to done or the finalIngredientName the same as the product name
     *
     */
    async useTool(matchingIngredients, toolIdentifier, kitchenTools) {
        const isOrderValid = this.validateOrder();
        // if(this.wasErrorUsingTheTools === true){
        //     throw ORDER_HAS_EXPIRED
        // }
        if (isOrderValid === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
            throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
        }
        if (isOrderValid === chefErrorMessages_1.ORDER_IS_ABANDONED) {
            throw chefErrorMessages_1.ORDER_IS_ABANDONED;
        }
        // Checks if the ingredients match
        const toolsMatch = matchingIngredients.find((i) => i.tool != toolIdentifier);
        const ingredientNames = matchingIngredients.map((i) => i.name);
        const firstMatchingIngredient = matchingIngredients[0];
        if (toolsMatch) {
            throw new Error(chefErrorMessages_1.INGREDIENTS_DONT_MATCH);
        }
        const expectedFinalName = this.getProductByID(firstMatchingIngredient.productID)?.getName();
        let tool = kitchenTools.getAvailableTool(toolIdentifier);
        // Waits until there is an available tool
        if (!tool) {
            console.log(`${chalk_1.default.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} is waiting for ${toolIdentifier} to become available...`);
        }
        while (!tool) {
            const promise = new Promise((res) => setTimeout(() => { res(kitchenTools.getAvailableTool(toolIdentifier)); }, 100));
            await promise.then((res) => tool = res);
            if (this.wasErrorUsingTheTools === true) {
                throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
            }
        }
        // if(kitchenTools.getToolType(toolIdentifier) === ToolType.nonBlocking && this.blocked){
        //     while(this.blocked){
        //         await new Promise((res) => setTimeout(res, 100))
        //     }
        // }
        // Uses the tool
        tool.addIngredients(matchingIngredients);
        matchingIngredients.forEach((i) => i.state = enums_1.IngredientState.inProgress);
        tool.setTimer(this.getMaxPreparationTime(matchingIngredients));
        if (this.wasErrorUsingTheTools === false) {
            console.log("\n" + `${chalk_1.default.hex(this.chefColor).bold(`Chef  ${this.chefName}`)} will use the ${toolIdentifier} for ${this.getMaxPreparationTime(matchingIngredients) / 1000} seconds on the following ingredients: ${chalk_1.default.bold(ingredientNames.join(", "))}.`);
        }
        if (this.wasErrorUsingTheTools === true) {
            throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
        }
        return tool.startTool(expectedFinalName, this.chefColor).then((result) => {
            if (this.wasErrorUsingTheTools === true) {
                throw chefErrorMessages_1.TOOLS_NOT_USED_PROPERLY_ORDER_EXPIRED;
            }
            if (this.verifyIfIngredientsAreDone(matchingIngredients)) {
                result.forEach((i) => {
                    if (i.finalIngredientName === expectedFinalName) {
                        this.addCompletedIngredient(i);
                    }
                    else {
                        throw chefErrorMessages_1.FINAL_INGREDIENT_NOT_VALID;
                    }
                });
            }
        }).catch((err) => {
            this.addCompletedIngredientsInStorage(matchingIngredients);
            throw err;
        });
    }
    /**
     * Looks through a list of ingredients and verifies if all the ingredients have their state set to
     * done
     * @param ingredients The list of ingredients
     * @returns True if all the ingredients are done
     * @returns False if there is an ingredient that is not done
     */
    verifyIfIngredientsAreDone(ingredients) {
        for (let i of ingredients) {
            if (i.state !== enums_1.IngredientState.done) {
                return false;
            }
        }
        return true;
    }
    /**
     * Given a list of ingredients, it finds the maximum value of their preparation time
     * @param matchingIngredients The list of ingredients
     * @returns {number} The maximum value
     */
    getMaxPreparationTime(matchingIngredients) {
        const preparationTimes = [];
        matchingIngredients.forEach((i) => {
            preparationTimes.push(i.preparationTime);
        });
        return Math.max(...preparationTimes);
    }
    /**
     * Looks trough the 'onGongProducts' map and 'productsWithCompletedIngredients' map and if all the products
     * from the 'productsWithCompletedIngredients' match all the final names of the ingredients
     * from the onGoingProducts. If so, the state of the product will be set to done.
     * @param productID The ID of the product that is to be assambled
     * @returns {true} True if the product was successfully assambled and it's state was changed to done
     * @returns {false} False if the product was not ready to be assambled
     */
    assambleProduct(productID) {
        const product = this.getProductByID(productID);
        const ingredients = this.ingredients.get(productID);
        if (!ingredients) {
            throw new Error("No product found with the provided ID");
        }
        if (!product) {
            throw new Error("No product found with the provided ID");
        }
        const undoneIngredient = ingredients.find((i) => i.state !== enums_1.IngredientState.done);
        if (undoneIngredient) {
            throw new Error("The product couldn't be assambled");
        }
        else {
            product.setProductState(enums_1.ProductStateEnum.done);
        }
    }
    /**
     * Looks in the order and if all the produts are marked to 'done', changes the order state to done
     */
    assambleOrder(order) {
        const isOrderValid = this.validateOrder();
        if (isOrderValid === chefErrorMessages_1.ORDER_HAS_EXPIRED) {
            throw new Error(chefErrorMessages_1.ORDER_HAS_EXPIRED);
        }
        if (isOrderValid === chefErrorMessages_1.ORDER_IS_ABANDONED) {
            throw new Error(chefErrorMessages_1.ORDER_IS_ABANDONED);
        }
        if (order.getOrderStatus() === enums_1.OrderStatusEnum.inProgress) {
            if (this.verifyIfOrderHasUndoneProducts(order) === false) {
                console.log(`${chalk_1.default.hex(this.chefColor).bold(`Chef ${this.chefName}`)} is assambling the order with the number: ${chalk_1.default.bold(order.getOrderNumber())}...`);
                console.log(`Order ${chalk_1.default.bold(order.getOrderNumber())} was assambled.`);
                order.setOrderStatus(enums_1.OrderStatusEnum.done);
            }
            else {
                throw new Error(chefErrorMessages_1.ORDER_IS_ABANDONED);
            }
        }
        else {
            throw new Error(chefErrorMessages_1.ORDER_IS_NEW);
        }
    }
    /**
     * Checks if the order is marked to done and if so, changes the state of the chef to idle, if
     * the chef is not expired. Also, the value of the order member will be set to null.
     * @returns {string} Confirmation message if the order was successfully delivered
     * @returns {string} Message if the delivery was not successfull
     * @returns {string} Message if the order of the chef is null when this method is called
     */
    deliverOrder(order, completeOrderQueue) {
        if (order.getOrderStatus() === enums_1.OrderStatusEnum.done) {
            completeOrderQueue.enqueue(order);
            console.log(chalk_1.default.hex(config_1.GOOD_COLOR).bold(`Order ${order.getOrderNumber()} is completed.`, "\n"));
            this.order = null;
            this.chefState = enums_1.ChefStateEnum.idle;
        }
        else {
            throw new Error(chefErrorMessages_1.ORDER_CANNOT_BE_DELIVERED);
        }
    }
    /**
     * Extracts the final names of ingredients with their state marked with done, from a
     * given array of ingredients
     * @param ingredients The array of ingredients from witch to extract the final names
     * @returns {string[]} The final names arrray
     * @remarks If no ingredient was marked with done, the array will be empty
     */
    extractFinalNames(ingredients) {
        const finalNames = [];
        ingredients.forEach((i) => {
            if (i.state === enums_1.IngredientState.done && !finalNames.includes(i.finalIngredientName)) {
                finalNames.push(i.finalIngredientName);
            }
        });
        return finalNames;
    }
    /**
     * Verifies if a given order is expired or not
     * @param {order} order The order that will be verified if it's expired or not
     * @returns {true} If the order it is called with is not expired
     * @returns {false} If the order it is called with is expired
     */
    checkIfTheOrderIsNew(order) {
        if (order.getOrderStatus() === enums_1.OrderStatusEnum.new) {
            return true;
        }
        return false;
    }
    /**
     * Checks if a product has it's state marked with in progress
     * @param productID The id of the product
     * @returns {true} True if the product is in progress
     * @returns {false} False if the product is not in progress
     */
    verifyIfProductIsInProgress(productID) {
        const product = this.getProductByID(productID);
        if (product?.getProductState() === enums_1.ProductStateEnum.inProgress) {
            return true;
        }
        return false;
    }
    /**
     * Verifies if all the products from the chef's order have their state set to done or are abandoned
     * @returns {true} true if all the products are done
     * @returns {false} false if there are undone products in the order
     */
    verifyIfOrderHasUndoneProducts(order) {
        for (let [key, val] of order.getExtendedEntries()) {
            const product = val.find((p) => p.getProductState() !== enums_1.ProductStateEnum.done);
            if (product) {
                return true;
            }
        }
        return false;
    }
    /**
     * Searches through the order for the product with the given productID
     * @param productID The ID of the product
     * @returns {Product} The product if it was found
     * @returns {null} Null if there was no product in the provided productID
     */
    getProductByID(productID) {
        const extendedEntries = this.order?.getExtendedEntries();
        if (!extendedEntries) {
            return null;
        }
        for (let [key, val] of extendedEntries) {
            const product = val.find((p) => p.getProductID() === productID);
            if (product) {
                return product;
            }
        }
        return null;
    }
    /**
     * Adds a new entry to the 'productsWithCompletedIngredients' map, where are kept
     * the completed ingredients, with their state marked to done, and the product that contains them
     * @param ingredient The ingredient
     * @returns {void} void
     */
    addCompletedIngredient(ingredient) {
        const entry = this.completedIngredients.get(ingredient.productID);
        if (!entry?.find((i) => i.name === ingredient.name)) {
            entry?.push(ingredient);
        }
        else {
            this.completedIngredients.set(ingredient.productID, [ingredient]);
        }
    }
    /**
     * Looks through the recipe of the given product and if it finds an ingredient name that is not in the
     * ALLOWED_INGREDIET_NAMES array, then the recipe is not valid
     * @param product
     * @returns true if the recipe is valid
     * @eturns false if the recipe is not valid ALLOWED_INGREDIET_NAMES.find((name) => name === i.name) === undefined
     */
    validateRecipe(product) {
        const isRecipeValid = product.getRecipe().getIngredientList().find((i) => {
            if (i.ingredientNature === enums_1.IngredientVariations.raw) {
                return defaultProducts_1.ALLOWED_RAW_INGREDIET_NAMES.find((name) => name === i.name) === undefined;
            }
            else {
                return defaultProducts_1.ALLOWED_MEAT_INGREDIET_NAMES.find((name) => name === i.name) === undefined;
            }
        });
        return isRecipeValid ? false : true;
    }
    /**
     * @throws If order is expired
     */
    validateOrder() {
        if (this.order?.getOrderStatus() === enums_1.OrderStatusEnum.expired) {
            return chefErrorMessages_1.ORDER_HAS_EXPIRED;
        }
        if (this.order?.getOrderStatus() === enums_1.OrderStatusEnum.abandoned) {
            return chefErrorMessages_1.ORDER_IS_ABANDONED;
        }
        return chefErrorMessages_1.ORDER_IS_VALID;
    }
}
exports.Chef = Chef;
