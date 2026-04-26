import { v4 as uuidv4 } from "uuid";
import {  OrderStatusEnum, ProductStateEnum,  } from "../enums/enums";
import { Product } from "./Product";
import { ORDER_TTL } from "../config/defaultOrderConfig";
import { MAX_PRODUCT_QUANTITY, MIN_PRODUCT_QUANTITY } from "../config/defaultProductConfig";
import { orderEntryType } from "../types/types";
import { ENTRY_ADDED, ENTRY_DOES_NOT_EXIST, ENTRY_REMOVED, MAX_PRODUCT_CAPACITY_WAS_REACHED, PROVIDED_QUANTITY_IS_INVALID } from "../infoMessages/orderMessages";
import { MIN_PRODUCT_ENTRIES, MAX_PRODUCT_ENTRIES } from "../config/defaultOrderConfig";
import { INVALID_CONFIGURATED_MAX_CAPACITY, INVALID_CONFIGURATED_MAX_PRODUCT_QUANTITY, INVALID_CONFIGURATED_MIN_CAPACITY, INVALID_CONFIGURATED_MIN_PRODUCT_QUANTITY, INVALID_MAX_CAPACITY, INVALID_MIN_CAPACITY, INVALID_QUANTITIES, MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM } from "../errorMessages/orderErrorMessages";

export class Order{
    static orderNumberCount: number = 1;
    private orderID: string;
    private customerID: string;
    private orderStatus: OrderStatusEnum = OrderStatusEnum.new;
    private orderNumber: number;
    private minProductsNumber: number = MIN_PRODUCT_ENTRIES
    private maxProductsNumber: number = MAX_PRODUCT_ENTRIES
    private minProductQuantity: number = MIN_PRODUCT_QUANTITY
    private maxProductQuantity: number = MAX_PRODUCT_QUANTITY
    private entriesCount: number = 0;
    private entries: Map<string, orderEntryType> = new Map(); // Each entry represents a product and it's quantity from the order ID, produs + quanity
    private extendedEntries: Map<string, Product[]> = new Map();
    TTL: number = ORDER_TTL;


    /**
     * Creates on order
     * @param customerID The ID of the customer that placed the order
     * @param TTL Optional, the order's expiry time in miliseconds
     */
    constructor(customerID: string, TTL?: number){
        this.validateConfigValues()
        this.orderID = uuidv4();
        this.orderNumber = Order.orderNumberCount;
        Order.orderNumberCount++;
        this.customerID = customerID;
        if(TTL){
            this.TTL = TTL
        }
        setTimeout(() => { this.orderStatus = OrderStatusEnum.expired }, this.TTL);
    }

    /**
     * Modifies the order based on a given order
     * @param {Order} order Will be used to create a new order
     * @returns {void}
     */
    renewOrder(): void{
        this.orderStatus = OrderStatusEnum.new
        this.entries.forEach((val, key) => {
            val.product.setProductState(ProductStateEnum.new)
        })
        this.setExtendedEntries()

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
    addEntry(product: Product, quantity: number): string{
        if(this.entriesCount >= this.maxProductsNumber){
            return MAX_PRODUCT_CAPACITY_WAS_REACHED
        }
        if(this.entriesCount + quantity >= this.maxProductsNumber){
            return MAX_PRODUCT_CAPACITY_WAS_REACHED
        }
        if(this.verifyQuantity(quantity) === false){
            return PROVIDED_QUANTITY_IS_INVALID
        }
        let found = false;
        let tempQuantity: number
        for(let [key, val] of this.entries){
            if(val.product.getName() === product.getName()){
                found = true;
                tempQuantity = val.quantity + quantity;
                if(this.verifyQuantity(tempQuantity)){
                    val.quantity = tempQuantity
                    this.entriesCount += quantity
                }
                else{
                    return PROVIDED_QUANTITY_IS_INVALID
                }
            }
        }
        if(found === false){
            this.entries.set(product.getProductID(), {product, quantity: quantity});
            this.entriesCount += quantity
        }
        this.setExtendedEntries()
        return ENTRY_ADDED;
    }

    /**
     * Searches for a product by the ID of the product and removes it from the order
     * @param productID Will be removed from the order
     * @returns {string} Confirmation message along with the name of the product
     * @returns {string} Message if the product does not exist in the order
     */
    removeEntry(productID: string): string{
        if(this.entries.size <= this.minProductsNumber){
            return MAX_PRODUCT_CAPACITY_WAS_REACHED
        }
        if(this.entries.has(productID)){
            this.entries.delete(productID);
            this.setExtendedEntries()
            return ENTRY_REMOVED;
        }
        return ENTRY_DOES_NOT_EXIST;
    }
    
    /**
     * @returns The order's ID
     */
    getOrderID(): string{
        return this.orderID;
    }

    /**
     * @returns The customer's ID
     */
    getCustomerID(): string{
        return this.customerID;
    }

    /**
     * @returns The status of the order
     */
    getOrderStatus(): OrderStatusEnum{
        return this.orderStatus;
    }

    /**
     * @returns The number of the order
     */
    getOrderNumber(): number{
        return this.orderNumber;
    }

    /**
     * @returns The extended entries array
     */
    getExtendedEntries(){
        return this.extendedEntries;
    }

    /**
     * @returns The entries map
     */
    getEntries(){
        return this.entries;
    }

    /**
     * @returns The TTL
     */
    getTTL(): number{
        return this.TTL
    }

    /**
     * Changes the state of the order with the provided state
     * @param productState The new state for the order
     * @returns {void}
     */
    setOrderStatus(status: OrderStatusEnum): void{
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
    setExtendedEntries(): void{
        const extendedEntries: Map<string, Product[]> = new Map();
        for(let [key, val] of this.entries){
            let extendedProducts: Product[] = [], i;
            extendedProducts.push(val.product);
            for(i = 1; i < val.quantity; i++){
                extendedProducts.push(val.product.createProduct());
            }  
            extendedEntries.set(key, extendedProducts)
        }
        this.extendedEntries = extendedEntries
    }

    private verifyQuantity(quantity: number){
        if(quantity < this.minProductQuantity){
            return false
        }
        if(quantity > this.maxProductQuantity){
            return false
        }
        else return true
    }

    private searchEntryByName(productName: string){
        for(let [key, val] of this.entries){
            if(productName === val.product.getName()){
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
    private validateConfigValues(){
        if(MIN_PRODUCT_ENTRIES < 0){
            throw new Error(INVALID_CONFIGURATED_MIN_CAPACITY)
        }
        if(MAX_PRODUCT_ENTRIES <= 0){
            throw new Error(INVALID_CONFIGURATED_MAX_CAPACITY)
        }
        if(MAX_PRODUCT_ENTRIES < MIN_PRODUCT_ENTRIES){
            throw new Error(MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM)
        }
        if(MIN_PRODUCT_QUANTITY < 0){
            throw new Error(INVALID_CONFIGURATED_MIN_PRODUCT_QUANTITY)
        }
        if(MAX_PRODUCT_ENTRIES <= 0){
            throw new Error(INVALID_CONFIGURATED_MAX_PRODUCT_QUANTITY)
        }
        if(MAX_PRODUCT_ENTRIES < MIN_PRODUCT_ENTRIES){
            throw new Error(INVALID_QUANTITIES)
        }
    }
}
