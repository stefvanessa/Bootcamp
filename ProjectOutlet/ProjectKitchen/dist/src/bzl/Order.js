"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Order = void 0;
const uuid_1 = require("uuid");
const enums_1 = require("../enums/enums");
const defaultOrderConfig_1 = require("../config/defaultOrderConfig");
const defaultProductConfig_1 = require("../config/defaultProductConfig");
const orderMessages_1 = require("../infoMessages/orderMessages");
const defaultOrderConfig_2 = require("../config/defaultOrderConfig");
const orderErrorMessages_1 = require("../errorMessages/orderErrorMessages");
class Order {
    static orderNumberCount = 1;
    orderID;
    customerID;
    orderStatus = enums_1.OrderStatusEnum.new;
    orderNumber;
    minProductsNumber = defaultOrderConfig_2.MIN_PRODUCT_ENTRIES;
    maxProductsNumber = defaultOrderConfig_2.MAX_PRODUCT_ENTRIES;
    minProductQuantity = defaultProductConfig_1.MIN_PRODUCT_QUANTITY;
    maxProductQuantity = defaultProductConfig_1.MAX_PRODUCT_QUANTITY;
    entriesCount = 0;
    entries = new Map(); // Each entry represents a product and it's quantity from the order ID, produs + quanity
    extendedEntries = new Map();
    TTL = defaultOrderConfig_1.ORDER_TTL;
    /**
     * Creates on order
     * @param customerID The ID of the customer that placed the order
     * @param TTL Optional, the order's expiry time in miliseconds
     */
    constructor(customerID, TTL) {
        this.validateConfigValues();
        this.orderID = (0, uuid_1.v4)();
        this.orderNumber = Order.orderNumberCount;
        Order.orderNumberCount++;
        this.customerID = customerID;
        if (TTL) {
            this.TTL = TTL;
        }
        setTimeout(() => { this.orderStatus = enums_1.OrderStatusEnum.expired; }, this.TTL);
    }
    /**
     * Modifies the order based on a given order
     * @param {Order} order Will be used to create a new order
     * @returns {void}
     */
    renewOrder() {
        this.orderStatus = enums_1.OrderStatusEnum.new;
        this.entries.forEach((val, key) => {
            val.product.setProductState(enums_1.ProductStateEnum.new);
        });
        this.setExtendedEntries();
    }
    /**
     * Takes a product and a quantity for the product and adds them as an entry to the order.
     * @remarks If the product already exists the quantity of it will be increased.
     * @param product The product
     * @param quantity The quantity of the product
     * @returns {string} Confirmation string if the product was added
     * @returns {string} If there the maximum capacity of the order was reached
     * @returns {string} If there the maximum capacity of the product quantity was reached
     * @returns {string} If the product already exists and the maximum capacity of the product quantity
     * will be reached in case the current quantity will be increased with the new quantity
     * @returns {string} If the product already exists and the maximum capacity of the order
     * will be reached in case the current quantity will be increased with the new quantity.
     */
    addEntry(product, quantity) {
        if (this.entriesCount >= this.maxProductsNumber) {
            return orderMessages_1.MAX_PRODUCT_CAPACITY_WAS_REACHED;
        }
        if (this.entriesCount + quantity >= this.maxProductsNumber) {
            return orderMessages_1.MAX_PRODUCT_CAPACITY_WAS_REACHED;
        }
        if (this.verifyQuantity(quantity) === false) {
            return orderMessages_1.PROVIDED_QUANTITY_IS_INVALID;
        }
        let found = false;
        let tempQuantity;
        for (let [key, val] of this.entries) {
            if (val.product.getName() === product.getName()) {
                found = true;
                tempQuantity = val.quantity + quantity;
                if (this.verifyQuantity(tempQuantity)) {
                    val.quantity = tempQuantity;
                    this.entriesCount += quantity;
                }
                else {
                    return orderMessages_1.PROVIDED_QUANTITY_IS_INVALID;
                }
            }
        }
        if (found === false) {
            this.entries.set(product.getProductID(), { product, quantity: quantity });
            this.entriesCount += quantity;
        }
        this.setExtendedEntries();
        return orderMessages_1.ENTRY_ADDED;
    }
    /**
     * Searches for a product by the ID of the product and removes it from the order
     * @param productID Will be removed from the order
     * @returns {string} Confirmation message along with the name of the product
     * @returns {string} Message if the product does not exist in the order
     */
    removeEntry(productID) {
        if (this.entries.size <= this.minProductsNumber) {
            return orderMessages_1.MAX_PRODUCT_CAPACITY_WAS_REACHED;
        }
        if (this.entries.has(productID)) {
            this.entries.delete(productID);
            this.setExtendedEntries();
            return orderMessages_1.ENTRY_REMOVED;
        }
        return orderMessages_1.ENTRY_DOES_NOT_EXIST;
    }
    /**
     * @returns The order's ID
     */
    getOrderID() {
        return this.orderID;
    }
    /**
     * @returns The customer's ID
     */
    getCustomerID() {
        return this.customerID;
    }
    /**
     * @returns The status of the order
     */
    getOrderStatus() {
        return this.orderStatus;
    }
    /**
     * @returns The number of the order
     */
    getOrderNumber() {
        return this.orderNumber;
    }
    /**
     * @returns The extended entries array
     */
    getExtendedEntries() {
        return this.extendedEntries;
    }
    /**
     * @returns The entries map
     */
    getEntries() {
        return this.entries;
    }
    /**
     * @returns The TTL
     */
    getTTL() {
        return this.TTL;
    }
    /**
     * Changes the state of the order with the provided state
     * @param productState The new state for the order
     * @returns {void}
     */
    setOrderStatus(status) {
        this.orderStatus = status;
    }
    /**
     * Creates an array of extended entries by creating new product instances that match the original product for each entry of the map with the quantity
     * bigger than one, and adding them to the array.
     *
     * For example: If an entry looks like this: <product, 3>, in the new extended entries array will be found the original
     * product instance and two new instances, with the same member values as the original product,
     * but with different ID's
     */
    setExtendedEntries() {
        const extendedEntries = new Map();
        for (let [key, val] of this.entries) {
            let extendedProducts = [], i;
            extendedProducts.push(val.product);
            for (i = 1; i < val.quantity; i++) {
                extendedProducts.push(val.product.createProduct());
            }
            extendedEntries.set(key, extendedProducts);
        }
        this.extendedEntries = extendedEntries;
    }
    verifyQuantity(quantity) {
        if (quantity < this.minProductQuantity) {
            return false;
        }
        if (quantity > this.maxProductQuantity) {
            return false;
        }
        else
            return true;
    }
    searchEntryByName(productName) {
        for (let [key, val] of this.entries) {
            if (productName === val.product.getName()) {
                return true;
            }
        }
        return false;
    }
    /**
     * @param {number} minChefs The minimum number of chefs
     * @param {number} maxChefs The maximum number of chefs
     *
     * @throws If the configurated minimum value - MIN_CHEFS_NUMBER - is smaller than 0
     * @throws If the configurated maximum value - MAX_CHEFS_NUMBER - is smaller than or equal to 0
     * @throws If  MAX_CHEFS_NUMBER is smaller than MIN_CHEFS_NUMBER
     * @throws If minChefs is smaller than MIN_CHEFS_NUMBER
     * @throws If maxChefs is bigger than MAX_CHEFS_NUMBER
     * @throws If maxChefs is smaller than minChefs
     */
    validateConfigValues() {
        if (defaultOrderConfig_2.MIN_PRODUCT_ENTRIES < 0) {
            throw new Error(orderErrorMessages_1.INVALID_CONFIGURATED_MIN_CAPACITY);
        }
        if (defaultOrderConfig_2.MAX_PRODUCT_ENTRIES <= 0) {
            throw new Error(orderErrorMessages_1.INVALID_CONFIGURATED_MAX_CAPACITY);
        }
        if (defaultOrderConfig_2.MAX_PRODUCT_ENTRIES < defaultOrderConfig_2.MIN_PRODUCT_ENTRIES) {
            throw new Error(orderErrorMessages_1.MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM);
        }
        if (defaultProductConfig_1.MIN_PRODUCT_QUANTITY < 0) {
            throw new Error(orderErrorMessages_1.INVALID_CONFIGURATED_MIN_PRODUCT_QUANTITY);
        }
        if (defaultOrderConfig_2.MAX_PRODUCT_ENTRIES <= 0) {
            throw new Error(orderErrorMessages_1.INVALID_CONFIGURATED_MAX_PRODUCT_QUANTITY);
        }
        if (defaultOrderConfig_2.MAX_PRODUCT_ENTRIES < defaultOrderConfig_2.MIN_PRODUCT_ENTRIES) {
            throw new Error(orderErrorMessages_1.INVALID_QUANTITIES);
        }
    }
}
exports.Order = Order;
