import chalk from "chalk";
import { ErrorMessages, OrderQueueMessages } from "../config/messagesConfig";
import { OrderPriority } from "./Enums/OrderPriorityEnum";
import { Order } from "./OrderType";
import { UUID } from "node:crypto";
import { logOrderQueue } from "../shared/logger";

// const enqueueMessage = function(id:string){
//     return console.log(chalk.bold.magentaBright(`\n[>] Order ${id} added to the Order Queue`));
// }

export class OrderQueue {

    public queue: Order[]; //The queue where all the order will be stored
    public head: object | null; // The first object in the queue, that is the most urgent order.
    public tail: object | null; //The last object in the queue, that is the least urgent order.

    private static orderQueueInstance: OrderQueue;

    //the order Queue is an array. The object on the position 0 is considered head, and is the most urgent order.
    //the object at the position length -1 is the tail object, and it is considered the least urgent order.

    /**
* Initializes an empty order queue.
* @remarks
* At initialization, both head and tail point to empty objects
* until orders are added to the queue.
*/

    //This constructor must be instanced only once.
    //singleton
    private constructor() {
        this.queue = [];
        this.head = {}; // most urgent order
        this.tail = {}; // least  urgent order

    }

    static getInstance() {
        if (OrderQueue.orderQueueInstance) {
            return this.orderQueueInstance;
        } else {
            OrderQueue.orderQueueInstance = new OrderQueue();
            return this.orderQueueInstance;
        }
    }

    /**
 * This method adds the received order from the Dispatch to the tail of the queue and it updates the tail pointer.
 * @param order - The order object 
 * @remarks
 * If the queue has only one order then head is equal to tail;
 * If the queue length >1 then, it calls the urgentNotification() and  nonUrgentNotification().
 * The  urgentNotification() method filters the queue, and keeps only the urgent orders.
 * The nonUrgentNotification() method filters the queue, and keeps only the batching orders.
 * The orderQueue will be equal to the concatenation between these 2 methods.
 * These methods will make the queue orderId, based on priority.
 * @returns a sorted orderQueue[]
 */
    public enqueue(order: Order): string {
        if (this.checkForOrderDuplicates(order) == true) {  // if this order you want to add is not the queue yet, then add it
            this.queue.push(order);
            //this.increaseTimesInTheQueue(order);    // to track how many times an order is inverted into the queue

            if (this.queue.length == 1) {     //if the length of the queue is equal to 1, then the head an tail point to the same order object
                this.tail = this.queue[0]!;
                this.head = this.tail;

            } else {
                this.sortQueueBasedOnPriority();  // else the orderQueue is sorted by priority, urgent orders first followed by batching orders
                this.head = this.queue[0]!;        // sets the head to the first order in the queue, that is the most urgent
                this.tail = this.queue[this.queue.length - 1]!; //! checks for null or undefined
                // sets the tail to the last order object from the Queue
            }
            // enqueueMessage(order.id) BEFORE CENTRALIZING MESSAGES
            logOrderQueue(OrderQueueMessages.enqueueMessage(order.id, order.ingredient));
            return OrderQueueMessages.orderAddedToTheQueue;

        } else {
            throw new Error(ErrorMessages.orderNotAddedToTheQueue);  // if the order is already in the queue , throw an error
        }

    }


    /**
    * This method checks if an order is in the queue
    * @param order - the sorted order queue
    * @returns False - if the order was already in the queue.
    * @returns True - if the order is not in the queue.
    */
    private checkForOrderDuplicates(order: Order): boolean {
        if (this.queue.find((element) => element === order)) {
            return false; //there are duplicates
        } else
            return true; //there are no duplicates

    }

    /**
  * This method sorts the orders from the queue based on priority.
  * @remarks Urgent orders are placed in the first part of the queue, and the batching orders are after the urgent orders.
  * @returns orderQueueSorted - a message that tells that the order was sorted.
 
  */
    private sortQueueBasedOnPriority(): string {
        const urgentOrders = this.urgentNotification();    // this an array with all urgent orders from the Order Queue
        const nonUrgentOrders = this.nonUrgentNotification(); // this an array with all batching orders from the Order Queue
        this.queue = urgentOrders.concat(nonUrgentOrders);    // concatenate the 2 array, so urgent orders are always first and after then the batching orders
        // and set the new array to the queue attribute
        return OrderQueueMessages.orderQueueSorted;
    }

    /**
     * Removes the order at the head of the queue and updates the head reference.
     * 
     * @remarks
     * - It checks if the orderQueue is not empty. 
     * - This method always removes the highest-priority order first.
     * - After removal, the head reference must be updated to the next order in the queue.
     * @returns The order object to be sent to the GoFor, noOrdersInTheQueue if the queue is empty.
     */
    public dequeue(): Order {
        if (this.queue.length === 0) {         // if the orderQueue does not have any orders, throw an error
            throw new Error(ErrorMessages.noOrdersInTheQueue);
        } else {
            const removedOrder = this.removeFirstOrder(); // the first order is removed
            if (this.queue.length === 0) {  // after the order was remove , the queue remains empty then the head and tail attribute point to empty objects
                this.head = {};
                this.tail = {};
            } else {
                this.head = this.queue[0]!; // after the order was remove , the queue still has orders, then the head is recalculated, so it points to the first order in the queue
                this.tail = this.queue[this.queue.length - 1]!; // same this for the tail, but points to the last order in the queue
            }

            return removedOrder;
        }


    }


    /**
  * This method removes the first order from the OrderQueue
  * @returns removedOrder - the order that was removed 
  */
    private removeFirstOrder(): Order {
        let removedOrder: Order;
        removedOrder = this.queue.shift()!;
        return removedOrder;
    }

    /**
 * This method places the urgent order ahead of non-urgent orders in the queue.
 * @param queue[] - the unsorted order queue
 * @remarks
 * Ensures that urgent orders are processed first.
 * @returns an array with all urgent orders
 */
    private urgentNotification(): Order[] {
        const urgentOrders = this.queue.filter((order) => order.priority == OrderPriority.URGENT) // filters the queue array and selects only the urgent orders
        return urgentOrders;
    }



    /**
* This method adds the non -urgent orders behind the urgent orders in the queue.
* @param queue[] - the unsorted order queue
* @returns an array with all batching orders
*/
    private nonUrgentNotification(): Order[] {
        const nonUrgentOrders = this.queue.filter((order) => order.priority == OrderPriority.BATCH) // filters the queue array and selects only the batching orders
        return nonUrgentOrders;
    }




}