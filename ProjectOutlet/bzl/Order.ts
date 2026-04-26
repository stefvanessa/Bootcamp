import { v4 as uuidv4 } from 'uuid';
import { Entry } from './Entry';
import { OrderState } from '../config/enums';
import { INCREASE_ORDER_NUMBER, DEFAULT_TTL } from '../config/config';
import { OrderMessages } from '../config/messages';
import chalk from 'chalk';

/**
 * Represents a customer's order containing requested products.
 */
export class Order {
  orderNumber: number;
  entries: Entry[];
  amount: number;
  private customerID: string;
  private orderID: string;
  private state: OrderState;
  private TTL: number;

  constructor(customerID: string, amount?: number, TTL?: number) {
    this.orderID = uuidv4();
    this.orderNumber = Math.floor(Math.random() * INCREASE_ORDER_NUMBER);
    this.customerID = customerID;
    this.state = OrderState.new;
    if (amount) {
      this.amount = amount;
    } else {
      this.amount = 0;
    }
    if (TTL) {
      this.TTL = TTL;
    } else {
      this.TTL = DEFAULT_TTL.order;
    }
    this.entries = [];
  }

  /**
   * Method used to create a default, empty order
   * @param product A map of product name and quantity to be added to order
   * @param customerID The ID of the customer who the order is assigned to
   * @param amount The total amount of the order
   * @returns The new created order
   *
   */
  createOrder(
    product: Map<string, number>,
    customerID: string,
    amount: number,
    TTL?: number
  ): Order {
    let order;
    if (TTL !== undefined) {
      order = new Order(customerID, amount, TTL);
    } else {
      order = new Order(customerID, amount);
    }
    order.setState(OrderState.new);
    order.addEntry(product);
    return order;
  }

  /**
   * Method used to add a new entry in an order
   * @param product Map of product name and quantity
   * @returns The new Entry
   */
  addEntry(product: Map<string, number>): Entry {
    this.setState(OrderState.inProgress);
    const productName = product.keys().next().value; // extracting the product name from map
    const quantity = product.values().next().value; // extracting the product quantity from map

    if (productName && quantity) {
      // checking if there exists an entry with that product
      const existingEntry = this.entries.find((entry) =>
        entry.product.has(productName)
      );

      if (this.state === OrderState.inProgress) {
        if (!existingEntry) {
          const newEntry = new Entry(product);
          newEntry.addProducts(product);
          this.entries.push(newEntry);
          return newEntry;
        } else {
          existingEntry.increaseQuantity(productName, quantity);
        }
        return existingEntry;
      } else {
        throw new Error(OrderMessages.mustBeInProgressToAdd);
      }

    } else throw new Error(OrderMessages.invalidEntry);
  }

  /**
   * Method used to remove an existing entry from an order
   * @param entry The ID of the entry to be removed
   * @returns A confirmation message
   */
  removeEntry(entryID: string): string {
    const indexOfEntryToDelete = this.entries.findIndex(
      (entry) => entry.getID() === entryID
    );

    if (this.entries.length === 0) {
      throw new Error(OrderMessages.emptyOrder);
    } else if (indexOfEntryToDelete === -1) {
      throw new Error(OrderMessages.noEntry);
    } else {
      this.entries.splice(indexOfEntryToDelete, 1);
    }
    return OrderMessages.removeEntry;
  }

  /**
   * Method used to retrieve the ID of an order
   * @returns The ID of the order
   */
  getOrderID(): string {
    return this.orderID;
  }

  /**
   * Method used to retrieve the ID of an order
   * @returns The ID of the order
   */
  getCustomerID(): string {
    return this.customerID;
  }

  /**
   * Method used to retrieve the state of an order
   * @returns state The updated state
   */
  getState(): OrderState {
    return this.state;
  }

  /**
   * Method used to modify the state of an order
   * @param state The updated state
   */
  setState(state: OrderState): void {
    this.state = state;
  }

  /**
   * Method used to retrieve the total amount of an order
   * @returns amount The updated state
   */
  getAmount(): number {
    return this.amount;
  }

  /**
   * Method used to modify the total amount of an order
   * @param amount The updated amount
   */
  setAmount(amount: number): void {
    this.amount = amount;
  }

  printOrder(): void {
    console.group(chalk.bold('Order details:'));
    console.log(`Order number ${chalk.cyan(this.orderNumber)}`);
    console.log(`For: ${chalk.cyan(this.getCustomerID())}`);
    this.entries.forEach((entry) => entry.printEntry());
    console.log(`Total: ${chalk.cyan(this.amount)}\n`);
    console.groupEnd();
  }
}
