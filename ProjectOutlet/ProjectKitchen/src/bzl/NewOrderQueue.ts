import { monitoringMethods } from "../../monitor/monitor";
import { MAX_ORDERS_NUMBER, MIN_ORDERS_NUMBER } from "../config/deafaultOrderQueueConfig";
import { INVALID_CONFIGURATED_MIN_CAPACITY, INVALID_CONFIGURATED_MAX_CAPACITY, MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM } from "../errorMessages/chefPoolErrorMessages";
import { PROVIDED_ORDER_ALREADY_EXISTS, ORDER_ADDED, ORDER_QUEUE_MAX_CAPACITY_WAS_REACHED } from "../infoMessages/orderQueueMessages";
import { INewOrderQueueStats } from "../interfaces/interfaces";
import { Order } from "./Order";
import { OrderQueue } from "./OrderQueue";

const INDEX_OF_THE_FIRST_ORDER = 0;
const VALUE_FOR_COUNT_FOR_ONE_EXISTING_ORDER = 1
const VALUE_FOR_COUNT_WHEN_QUEUE_IS_EMPTY = 0
const DIFFERENCE_BETWEEN_COUNT_AND_THE_LAST_ORDER_INDEX = 1

export class NewOrderQueue extends OrderQueue{
    private minOrders = MIN_ORDERS_NUMBER
    private maxOrders = MAX_ORDERS_NUMBER

    static nrOfOrders: number = 0;
    static nrOfNewOrders: number = 0;
    static nrOfExpiredOrders: number = 0;

     /**
     * Creates an OrderQueue instance
     * @param {number} minOrders The minimum number of chefs
     * @param {number} maxOrders The maximum number of chefs
     * 
     * @throws If the configurated minimum value - MIN_ORDERS_NUMBER - is smaller than 0
     * @throws If the configurated maximum value - MAX_ORDERS_NUMBER - is smaller than or equal to 0
     * @throws If MAX_ORDERS_NUMBER is smaller than MIN_ORDERS_NUMBER
     * @throws If minChefs is smaller than MIN_ORDERS_NUMBER
     * @throws If maxChefs is bigger than MAX_ORDERS_NUMBER
     * @throws If maxChefs is smaller than minChefs
     */
    constructor(){
        super()
        this.validateConfig()
        monitoringMethods.set(NewOrderQueue.name, this.getStats)
    }

    /**
     * @returns an object containing the values of the members that monitor statistics
     */
    getStats(): INewOrderQueueStats{
        return {
            nrOfOrders: NewOrderQueue.nrOfOrders,
            nrOfNewOrders: NewOrderQueue.nrOfNewOrders,
            nrOfExpiredOrders: NewOrderQueue.nrOfExpiredOrders
        }
    }

    /**
    * Adds a new order at the tail of the order queue
    * @param {Order} order Will be added at the end of the queue
    * @returns {string} Confirmation message along with the number of the order 
    * @returns {string} If the provided order already exists in the queue
    * @returns {string} If the capacity of the order queue was reached 
    */
    enqueue(order: Order): string{
            const existingOrder = this.orders.find((o) => o.getOrderID() === order.getOrderID());
            if(existingOrder){
                return PROVIDED_ORDER_ALREADY_EXISTS
            }
            if(this.count < this.maxOrders){
                this.orders[this.count] = order;
                this.count++;
                if(this.count === VALUE_FOR_COUNT_FOR_ONE_EXISTING_ORDER){
                    this.head = this.tail = order
                }
                else{
                    this.tail = order
                }
                return ORDER_ADDED;
            }
            else{
                return ORDER_QUEUE_MAX_CAPACITY_WAS_REACHED
            }     
    }
        
    /**
    * Removes the order from the first position in the array (head of the queue)
    * @returns {Order} The order form the queue that was removed
    * @returns {null} If the queue is empty
    * @returns {null} If the minimum capacity was reached
    */
    dequeue(): Order | null{
            if(this.orders.length >= this.minOrders){
                const firstOrder = this.orders[INDEX_OF_THE_FIRST_ORDER];
                this.orders.shift();
                this.count--;
                if(this.count !== VALUE_FOR_COUNT_WHEN_QUEUE_IS_EMPTY){
                    this.head = this.orders[INDEX_OF_THE_FIRST_ORDER]
                    this.tail = this.orders[this.count - DIFFERENCE_BETWEEN_COUNT_AND_THE_LAST_ORDER_INDEX]
                }
                else{
                    this.head = this.tail = null
                }
                return firstOrder;
            }
            return null
    }

    /**
     * @param {number} minOrders The minimum number of orders
     * @param {number} maxOrders The maximum number of orders
     * 
     * @throws If the configurated minimum value - MIN_ORDERS_NUMBER - is smaller than 0
     * @throws If the configurated maximum value - MAX_ORDERS_NUMBER - is smaller than or equal to 0
     * @throws If  MAX_ORDERS_NUMBER is smaller than MIN_ORDERS_NUMBER
     * @throws If minOrders is smaller than MIN_ORDERS_NUMBER
     * @throws If maxOrders is bigger than MAX_ORDERS_NUMBER
     * @throws If maxOrders is smaller than minChefs
     */
    private validateConfig(){
        if(MIN_ORDERS_NUMBER < 0){
            throw new Error(INVALID_CONFIGURATED_MIN_CAPACITY)
        }
        if(MAX_ORDERS_NUMBER <= 0){
            throw new Error(INVALID_CONFIGURATED_MAX_CAPACITY)
        }
        if(MAX_ORDERS_NUMBER < MIN_ORDERS_NUMBER){
            throw new Error(MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM)
        }
    }
}