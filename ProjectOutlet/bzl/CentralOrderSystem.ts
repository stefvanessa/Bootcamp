import {
  OrderState,
} from '../config/enums';
import { Order } from './Order';
import {
  OrderMessages,
} from '../config/messages';
import { OrderType, ProductType } from '../config/types';
import { DefaultOrder } from '../config/outletWallet';
import { isEmpty } from 'lodash';
import { DEFAULT_TTL, ORDER_AMOUNT_AFTER_ROLLBACK } from '../config/config';
import { OrderStatisticsTemplate } from '../config/interfaces';
import { EMPTY_STRING } from '../ProjectBank/src/const';
import { Outlet } from '../ProjectBank/src/mocks';

/**
 * Manages the lifecycle of customer orders.
 */
export class CentralOrderSystem extends Outlet {
  orders: Order[];

  private totalOrders: number;
  private failedOrders: number;
  private completedOrders: number;
  private ordersInProgress: number;

  constructor() {
    super(EMPTY_STRING);

    this.orders = [];

    this.totalOrders = 0;
    this.failedOrders = 0;
    this.completedOrders = 0;
    this.ordersInProgress = 0;
  }

  /**
   * Method used to create a new order or add entries in the specified order
   * @param product Object containing product name, quantity and price
   * @param customerID Id of customer who the order is for
   * @param orderID Optional, if the order already exists
   */
  createOrder(
    product: ProductType,
    customerID: string,
    orderID?: string,
    TTL?: number
  ): OrderType {
    const existingOrder = this.orders.find(
      (order) => order.getOrderID() === orderID
    );
    const newProduct = new Map([
      [product.productName, product.productQuantity],
    ]);

    // if no order exists with the specified id, a new order gets created
    if (!existingOrder) {
      const amount = this.calculateAmount(product);
      let newOrder;
      if (TTL !== undefined) {
        newOrder = DefaultOrder.createOrder(newProduct, customerID, amount, TTL);
      } else {
        newOrder = DefaultOrder.createOrder(newProduct, customerID, amount);
      }
      this.totalOrders += 1;
      this.ordersInProgress += 1;
      setTimeout(() => {
        // when an order expires, if it is not done or abandoned, the state becomes expired
        if (
          newOrder.getState() !== OrderState.done &&
          newOrder.getState() !== OrderState.abandoned
        ) {
          this.setOrderState(newOrder.getOrderID(), OrderState.expired);
        }
      }, DEFAULT_TTL.order);

      this.orders.push(newOrder);
      return this.OrderToPlainObject(newOrder);

      // if the order exists, only add a new entry in it
    } else {
      existingOrder.amount = this.calculateAmount(product, existingOrder);
      if (existingOrder.getState() === OrderState.inProgress) {
        existingOrder.addEntry(newProduct);  // only add entries if order is in progress
      }
      return this.OrderToPlainObject(existingOrder);
    }
  }

  /**
   * Method used to reset an order's state and remove entries 
   * @param orderID The ID of the order to be rolled back
   */
  rollback(orderID: string): string {
    const orderToBeRolledback = this.orders.find(
      (order) => order.getOrderID() === orderID
    );
    this.failedOrders += 1;
    this.ordersInProgress -= 1;
    if (orderToBeRolledback) {
      // remove all entries from order
      while (!isEmpty(orderToBeRolledback.entries)) {
        orderToBeRolledback.entries.forEach((entry) =>
          orderToBeRolledback.removeEntry(entry.getID())
        );
      }
      // reset order amount to 0
      orderToBeRolledback.amount = ORDER_AMOUNT_AFTER_ROLLBACK;

      return OrderMessages.rollback;
    } else throw new Error(OrderMessages.noOrder);
  }

  /**
   * Method used to calculate the total amount of the order
   * @param product The product to be added
   * @param order The order for which the amount is calculated
   * @returns The total amount of the order
   */
  calculateAmount(product: ProductType, order?: Order): number {
    let total: number;
    if (order) {
      total = order.amount;
    } else total = 0;
    // total amount of order is incremented with the new product's price time quantity
    total = total + (product.productPrice * product.productQuantity);
    return total;
  }

  /**
   * Method used to change the state of an order
   * @param orderID The ID of the order who's state is updated
   * @param state The state to be updated for specified order
   */
  setOrderState(orderID: string, state: OrderState): OrderType {
    const currentOrder = this.orders.find(
      (order) => order.getOrderID() === orderID
    );
    if (currentOrder) {
      if (currentOrder.getState() !== OrderState.expired) {
        // set order state to the specified one and return it
        currentOrder.setState(state);
        if (state === OrderState.done) {
          this.completedOrders += 1;
          this.ordersInProgress -= 1;
        }
      }
      return this.OrderToPlainObject(currentOrder);
    } else throw new Error(OrderMessages.noOrder);
  }

  /**
   * Method used to retrieve an order
   * @param orderID The order to retrieve
   * @returns An object containing info about order
   */
  getOrder(orderID: string): OrderType {
    const currentOrder = this.orders.find(
      (order) => order.getOrderID() === orderID
    );
    if (currentOrder) {
      return this.OrderToPlainObject(currentOrder);
    } else throw new Error(OrderMessages.noOrder);
  }

  /**
   * Method used to transfrom an order into plain object
   * @param order The order to be transformed
   * @returns An object containing info about the order
   */
  private OrderToPlainObject(order: Order): OrderType {
    return {
      orderID: order.getOrderID(),
      orderNumber: order.orderNumber,
      customerID: order.getCustomerID(),
      amount: order.getAmount(),
      state: order.getState(),
      entries: order.entries,
    };
  }

  /**
   * Method used to monitor order activity
   */
  monitorStatistics(): OrderStatisticsTemplate {
    return {
      totalOrders: this.totalOrders,
      completedOrders: this.completedOrders,
      failedOrders: this.failedOrders,
      ordersInProgress: this.ordersInProgress
    };
  }
}
