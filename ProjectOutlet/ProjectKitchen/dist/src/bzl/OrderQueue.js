"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderQueue = void 0;
const orderQueueMessages_1 = require("../infoMessages/orderQueueMessages");
const INDEX_OF_THE_FIRST_ORDER = 0;
const VALUE_FOR_COUNT_FOR_ONE_EXISTING_ORDER = 1;
const VALUE_FOR_COUNT_WHEN_QUEUE_IS_EMPTY = 0;
const DIFFERENCE_BETWEEN_COUNT_AND_THE_LAST_ORDER_INDEX = 1;
class OrderQueue {
    orders;
    count = 0;
    head;
    tail;
    constructor() {
        this.orders = [];
        this.head = null;
        this.tail = null;
    }
    /**
    * Adds a new order at the tail of the order queue
    * @param {Order} order Will be added at the end of the queue
    * @returns {string} Confirmation message along with the number of the order
    * @returns {string} If the provided order already exists in the queue
    */
    enqueue(order) {
        const existingOrder = this.orders.find((o) => o.getOrderID() === order.getOrderID());
        if (existingOrder) {
            return orderQueueMessages_1.PROVIDED_ORDER_ALREADY_EXISTS;
        }
        this.orders[this.count] = order;
        this.count++;
        if (this.count === VALUE_FOR_COUNT_FOR_ONE_EXISTING_ORDER) {
            this.head = this.tail = order;
        }
        else {
            this.tail = order;
        }
        return orderQueueMessages_1.ORDER_ADDED;
    }
    /**
    * Removes the order from the first position in the array (head of the queue)
    * @returns {Order} The order form the queue that was removed
    * @returns {null} If the queue is empty
    */
    dequeue() {
        const firstOrder = this.orders[INDEX_OF_THE_FIRST_ORDER];
        this.orders.shift();
        this.count--;
        if (this.count !== VALUE_FOR_COUNT_WHEN_QUEUE_IS_EMPTY) {
            this.head = this.orders[INDEX_OF_THE_FIRST_ORDER];
            this.tail = this.orders[this.count - DIFFERENCE_BETWEEN_COUNT_AND_THE_LAST_ORDER_INDEX];
        }
        else {
            this.head = this.tail = null;
        }
        return firstOrder;
    }
    /**
    * @returns {number} The number of orders in the order queue
    */
    getCount() {
        return this.count;
    }
    /**
    * @returns {Order[]} The order queue
    */
    getOrderQueue() {
        return this.orders;
    }
}
exports.OrderQueue = OrderQueue;
