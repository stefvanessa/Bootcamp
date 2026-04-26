import { randomUUID, UUID } from "crypto";
import { OrderPriority } from "../Order/Enums/OrderPriorityEnum";
import { OrderStatus } from "../Order/Enums/OrderStatusEnum";
import { StorageNotification } from "../Storage/StorageTypes";
import { Order } from "../Order/OrderType";
import { IngredientName } from "../Ingredient/IngredientEnums";
import { BATCH_THRESHOLD, URGENT_THRESHOLD } from "../config/storageConfig";
import {
  activeOrdersHandler,
  notificationQueue,
} from "../shared/intermediateObjects";
import { cloneDeep } from "lodash";
import { calculatePercentage, checkQuantityFields } from "../shared/helperFunctions";
import { DispatchMessages } from "../config/messagesConfig";
import { OrderQueue } from "../Order/OrderQueue";
import { logDispatch } from "../shared/logger";
import { CREATE_ORDER_DELAY } from "../config/dispatchConfig";

/**
* Processes shortage notifications from Storage units and creates orders.
* Responsibilities:
* -  Pulls notifications from the global queue and keeps only the most recent state for each ingredient
* -  Determines order priority (BATCH or URGENT) based on the configured thresholds
* -  Avoids redundant orders by tracking orders and takes into consideration the already ordered quantity
* -  Registers created orders with the global activeOrdersHandler and cleans up finished ones
*/
export class Dispatch {

  /**Represents a unique id for the current instance.*/
  public readonly id: UUID;

  /**
   * Holds the latest notification per ingredient.
   * Using a map ensures that if multiple notifications arrive for the same ingredient, before processing, only the
   * most recent state is saved.
   * key -> ingredient name
   * value -> most recent notification for that ingredient
   */
  private dispatchNotifications: Map<IngredientName, StorageNotification>;

  /**
   * Tracks all orders created by this dispatcher that have not yet been completed or cancelled.
   *
   * Used to:
   * -  Avoid duplicate orders (hasPendingOrderWithPriority)
   * -  Account for already ordered quantity before creating a new order (getPendingQuantity)
   *
   * Cleaned up at the start of every processNotifications cycle from deleteFinishedOrders.
   */
  private pendingOrders: Order[];

  constructor() {
    this.id = randomUUID();
    this.dispatchNotifications = new Map();
    this.pendingOrders = [];
  }

  /**
   * Drains the global notification queue into the dispatcher's internal map.
   * If multiple notifications exist for the same ingredient, only the last one is kept such that orders are always based
   * on the most current quantity reading.
   * Triggers processNotifications once the queue is fully drained.
   * @returns {number} The number of fetched notifications
   */
  public ingestNotifications(): Promise<number> {
    if (notificationQueue.length === 0) {
      logDispatch(DispatchMessages.ingestNotifications.queueEmpty);
      return Promise.resolve(0);
    } else {
      let notificationsFetchedCounter: number = 0;
      //Drains the queue fully before processing so dispatchNotifications always contains
      //the latest state for each ingredient
      while (notificationQueue.length > 0) {
        const notification: StorageNotification = notificationQueue.shift()!;
        if (this.isValidNotification(notification)) {
          this.dispatchNotifications.set(notification.ingredient, notification);
          notificationsFetchedCounter++;
        } else {
          logDispatch(DispatchMessages.ingestNotifications.invalidNotification);
        }
      }

      //Gets rid of finished (complete or cancelled) orders before processing the next set of notifications
      this.clearFinishedOrders();
      //Called after the queue was fully drained
      return this.processNotifications().then(() => {
        logDispatch(DispatchMessages.ingestNotifications.fetched(notificationsFetchedCounter));
        return notificationsFetchedCounter;
      });
    }
  }

  /**
   * Returns a deep copy of the dispatcher's current notification map.
   * The copy prevents callers from internal modifying.
   * Used for inspection and testing.
   * @returns {ReadonlyMap<IngredientName, StorageNotification>}
   * Snapshot of all pending notifications
   */
  public getDispatchNotifications(): ReadonlyMap<IngredientName, StorageNotification> {
    return cloneDeep(this.dispatchNotifications);
  }

  /**
   * Returns a deep copy of the current pending orders list.
   * The copy prevents callers from internal modifications.
   * Used for inspection and testing
   * @returns Snapshot of all orders that have been created but not yet completed or cancelled
   */
  public getPendingOrders(): ReadonlyArray<Order> {
    return cloneDeep(this.pendingOrders);
  }

  /**
   * Core processing cycle. For each ingredient with a pending notification, it:
   * -  cleans up any orders that have been finished since the last cycle
   * -  determines the order priority from the current quantity percentage
   * -  skips the ingredient if no order is needed (i.e. priority is NONE)
   * -  attempts to create and enqueue an order, then clears the processed notification
   * @returns {number} The amount of notifications that resulted in a new order being enqueued
   */
  private processNotifications(): Promise<number> {
    //snapshot of the keys to avoid issues if the map is modified during the loop
    const ingredients: IngredientName[] = Array.from(
      this.dispatchNotifications.keys(),
    );
    let enqueuedOrdersCounter: number = 0;
    //TO UPDATE: PLAIN RETURNS
    return ingredients.reduce((chain, ingredient) => {
      return chain.then(() => {
        const latestNotification = this.getLatestNotification(ingredient)!;
        const orderPriority = this.getOrderPriority(latestNotification);

        if (orderPriority === OrderPriority.NONE) {
          logDispatch(DispatchMessages.processNotifications.nonePriority(ingredient));
          this.clearNotification(latestNotification);
          return Promise.resolve();

        } else if (this.hasPendingOrderWithPriority(latestNotification.ingredient, orderPriority)) {
          logDispatch(DispatchMessages.createAndEnqueueOrder.duplicatePriority(ingredient, orderPriority));
          return Promise.resolve();

        } else {
          return this.createAndEnqueueOrder(latestNotification, orderPriority).then(() => {
            logDispatch(DispatchMessages.processNotifications.orderCreated(ingredient, orderPriority));
            this.clearNotification(latestNotification);
            enqueuedOrdersCounter++;
          });
        }
      });
    }, Promise.resolve()).then(() => {
      logDispatch(DispatchMessages.processNotifications.enqueuedCount(enqueuedOrdersCounter));
      return enqueuedOrdersCounter;
    });
  }

  /**
   * Checks whether an active (i.e. not cancelled, not completed) order already exists for the given ingredient at
   * the given priority level.
   * Used for preventing to create duplicate orders when the storage is already being restocked.
   * @param ingredient The ingredient to check
   * @param priority The priority level to match
   * @returns True if a matching active order is already pending
   */
  private hasPendingOrderWithPriority(ingredient: IngredientName, priority: OrderPriority): boolean {
    let hasPendingOrders: boolean = this.pendingOrders.some(
      (order) =>
        order.ingredient === ingredient &&
        order.priority === priority &&
        order.status !== OrderStatus.CANCELLED &&
        order.status !== OrderStatus.COMPLETED,
    );
    return hasPendingOrders;
  }

  /**
   * Validates a notification pulled from the global queue before it enters the dispatcher's map.
   * Rejects notification with out of bounds quantities, unknown ingredients or min value greater than max value.
   * If the notification is invalid, it gets ignored and the execution goes further.
   * @param notification The evaluated notification
   * @returns {boolean} True if the notification is safe to process, or false otherwise
   */
  private isValidNotification(notification: StorageNotification): boolean {
    const minQuantity = notification.minStorageQuantity;
    const maxQuantity = notification.maxStorageQuantity;
    const currentQuantity = notification.currentQuantity;
    let isValid =
      checkQuantityFields(minQuantity, maxQuantity, currentQuantity) &&
      Object.values(IngredientName).includes(notification.ingredient);
    return isValid
  }

  /**
   * Determines the order priority by computing the ingredient's current percentage and mapping it
   * to its configured threshold.
   * @param notification The evaluated notification
   * @returns {OrderPriority} URGENT, BATCH or NONE, depending on the current level
   */
  private getOrderPriority(notification: StorageNotification): OrderPriority {
    const percentage: number = this.getNotificationPercentage(notification);
    const priority: OrderPriority = this.setOrderPriority(percentage, notification.ingredient);
    return priority;
  }

  /**
   * Retrieves the most recent notification for the given ingredient from the internal map.
   * @param ingredient The ingredient to look for
   * @returns {StorageNotification | undefined} The current notification or undefined if it doesn't exist
   */
  private getLatestNotification(ingredient: IngredientName): StorageNotification {
    let latestNotification: StorageNotification = this.dispatchNotifications.get(ingredient)!;
    return latestNotification;
  }

  /**
   * Attempts to create and enqueue an order for the given ingredient.
   * Will skip order creation if:
   * -  The quantity to order is zero or less
   * On success, the order is pushed to ordersToEnqueue, registered in activeOrdersHandler and added to the local
   * pendingOrders list.
   * @param ingredient The ingredient to restock
   * @param notification The notification that triggered this order attempt
   * @returns {boolean} True if the order has been created and enqueued successfully
   * @remarks Assumes the priority is not NONE and no duplicate pending order exists for this ingredient,
   * as both are checked in processNotifications before this call.
   */
  private createAndEnqueueOrder(notification: StorageNotification, orderPriority: OrderPriority): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const quantityToOrder: number = this.computeFinalQuantity(notification)
        const order: Order = this.createNewOrder(notification, orderPriority, quantityToOrder);
        this.registerOrder(order)
        logDispatch(DispatchMessages.createAndEnqueueOrder.orderEnqueued(notification.ingredient, quantityToOrder, orderPriority));
        resolve(true);
      }, CREATE_ORDER_DELAY)
    })
  }

  /**
   * Computes the quantity that needs to be ordered by checking how much the storage needs for the ingredient
   * to be filled at maximum capacity and how much was already ordered for that ingredient
   * @param notification The ingredient's notification (holds the amounts needed for computing)
   * @returns {number} The amount of ingredients that will be ordered
   */
  private computeFinalQuantity(notification: StorageNotification): number {
    const totalRequired: number = this.computeTotalRequired(notification);
    const alreadyPendingQuantity: number = this.getPendingQuantity(notification.ingredient);
    const quantityToOrder: number = this.computeQuantityToOrder(totalRequired, alreadyPendingQuantity);
    return quantityToOrder;
  }

  /**
   * Registers the order inside OrderQueue's queue and inside dispatcher's internal pending orders,
   * and also saves the order id inside the active orders registry
   * @param order
   */
  private registerOrder(order: Order): string {
    OrderQueue.getInstance().enqueue(order);
    activeOrdersHandler.add(order.id);
    this.pendingOrders.push(order);
    return `${order} has been successfully registered`;
  }

  /**
   * Computes the quantity that needs to be ordered while taking into consideration the already ordered amount.
   * @param totalRequired The quantity that the storage requires in order to be at 100% capacity
   * @param alreadyPending The quantity that has already been ordered
   * @returns {number} The amount the new order will request
   */
  private computeQuantityToOrder(totalRequired: number, alreadyPending: number): number {
    let result: number = totalRequired - alreadyPending;
    return result;
  }

  /**
   * Helper method that computes the quantity that has already been ordered for an ingredient.
   * @param ingredient The ingredient that the already ordered quantity will be computed for
   * @returns {number} The quantity that has already been ordered
   */
  private getPendingQuantity(ingredient: IngredientName): number {
    let pendingQuantity: number = this.pendingOrders
      .filter((order) =>
        order.ingredient === ingredient &&
        order.status !== OrderStatus.CANCELLED &&
        order.status !== OrderStatus.COMPLETED,
      ).reduce((sum, order) => sum + order.requiredQuantity, 0);
    return pendingQuantity;
  }

  /**
   * Computes the total units needed to bring the ingredient from its current quantity to maxQuantity.
   * @param notification The notification carrying the current and max quantity values
   * @returns {number} The number of units needed to reach max quantity values
   */
  private computeTotalRequired(notification: StorageNotification): number {
    let totalRequired: number = notification.maxStorageQuantity - notification.currentQuantity;
    return totalRequired;
  }

  /**
   * Removes the notification from the internal map only if it is still
   * the most recent one for the given ingredient.
   * If a newer notification arrived while this one was being processed,
   * it is left in place so it will be picked up in the next cycle.
   * @param ingredient The ingredient whose notification might be deleted
   * @param processedNotification The notification that was just acted on
   * @returns {boolean} True if the notification has been deleted, or false otherwise
   */

  private clearNotification(processedNotification: StorageNotification): boolean {
    const currentNotification: StorageNotification = this.dispatchNotifications.get(processedNotification.ingredient)!;
    if (currentNotification && currentNotification.id === processedNotification.id) {
      this.dispatchNotifications.delete(processedNotification.ingredient);
      return true;
    } else {
      return false;
    }
  }

  /**
   * Converts a notification's currentQuantity into a percentage, relative to its min/max bounds.
   * @param notification The notification to be evaluated
   * @returns {number} A value between 0 and 100, representing the current level
   */
  private getNotificationPercentage(notification: StorageNotification): number {
    const percentage: number = calculatePercentage(
      notification.currentQuantity,
      notification.maxStorageQuantity,
      notification.minStorageQuantity,
    );
    return percentage;
  }

  /**
   * Maps a percentage level to an order priority based on the configured thresholds.
   * -  Above BATCH_THRESHOLD -> NONE (no order required)
   * -  Between thresholds  -> BATCH
   * -  Below URGENT_THRESHOLD -> URGENT
   * @param percentage The current level as percentage
   * @returns {string} The corresponding priority
   */
  private setOrderPriority(percentage: number, ingredient: IngredientName): OrderPriority {
    if (percentage > BATCH_THRESHOLD) {
      logDispatch(DispatchMessages.setOrderPriority.none(ingredient));
      return OrderPriority.NONE;
    } else if (percentage < URGENT_THRESHOLD) {
      logDispatch(DispatchMessages.setOrderPriority.urgent(ingredient));
      return OrderPriority.URGENT;
    } else {
      logDispatch(DispatchMessages.setOrderPriority.batch(ingredient));
      return OrderPriority.BATCH;
    }
  }

  /**
   * Constructs a new Order object ready to be pushed to the order queue.
   * The order is initialized with PENDING status and timesInQueue set to 0.
   * @param notification The notification that triggered the creation of this order
   * @param priority The priority of the store unit
   * @returns {Order} The newly created order
   * @remarks Assumes quantity is positive, as it is validated in createAndEnqueueOrder before this call.
   */
  private createNewOrder(notification: StorageNotification, priority: OrderPriority, quantity: number): Order {
    let newOrder: Order = {
      id: randomUUID(),
      ingredient: notification.ingredient,
      requiredQuantity: quantity,
      priority,
      status: OrderStatus.PENDING,
    };
    return newOrder;
  }

  /**
   * Removes completed or cancelled orders from the pending list and
   * removes their IDs from the global activeOrdersHandler.
   * Called at the start of every processNotifications cycle to ensure
   * getPendingQuantity and hasPendingOrderWithPriority only see live orders.
   * @returns {Order[]} The orders that were deleted from pending orders (i.e. the finished orders)
   * @remark This method does not determine when an order is finished. It only reacts to the order's status.
   * The lifecycle of an order is controlled externally (by StorageHandler, after refilling, or by GoFor, after cancelling).
   * Since the order's reference is shared across the system, any status update is reflected here.
   */
  private clearFinishedOrders(): Order[] {
    let finishedOrders: Order[] = [];
    this.pendingOrders = this.pendingOrders.filter((order) => {
      const isActive: boolean =
        order.status !== OrderStatus.CANCELLED &&
        order.status !== OrderStatus.COMPLETED;
      if (!isActive) {
        activeOrdersHandler.delete(order.id);
        finishedOrders.push(order);
      }
      return isActive;
    });
    return finishedOrders;
  }
}