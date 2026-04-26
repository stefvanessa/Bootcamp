// CLASSES
import { Customer, CustomerQueue, Menu, Product, Recipe, Util, CentralOrderSystem } from '.';
// CONFIG
import { BASE_MENU_TEMPLATE, DEFAULT_CUSTOMER_OPERATOR_NAME } from '../config/config';
// TYPES
import { OrderType, OrderIteratorType } from '../config/types';
// ENUMS
import { CustomerOperatorState, OrderState } from '../config/enums';
// CONTRACTS
import { MenuBuilderConstraints } from '../config/interfaces';
// ERRORS
import {
  CustomerOperatorMsg,
  OrderMessages,
  CustomerMsg,
} from '../config/messages';
// THIRD PARTY
import { v4 as uuid } from 'uuid';
import chalk from 'chalk';
import { printTable } from 'console-table-printer';
import { CustomerStates } from '../ProjectBank/src/enums';

export class CustomerOperator {
  private id: string = uuid();
  name: string;
  private state: CustomerOperatorState = CustomerOperatorState.idle;
  private order?: OrderType;
  private customerId?: string;
  private menu: Menu;
  private menuTemplate: MenuBuilderConstraints[] = BASE_MENU_TEMPLATE;

  /**
   * Creates a customer operator with a:
   * - Default id (uuid)
   * - Default state (idle)
   * @param menu
   */
  constructor(menu: Menu, name?: string) {
    this.menu = menu;
    this.name = name ?? DEFAULT_CUSTOMER_OPERATOR_NAME;
  }

  /**
   * Starts the flow where a Customer can purchase and receive one or more Products.
   * @param customerQueue The queue of customers.
   * @param COS Instance of CentralOrderSystem
   */
  startCustomerInteraction(customerQueue: CustomerQueue, COS: CentralOrderSystem): void {
    // Customer Operator needs to be in the idle state, meaning he is free, to start a Customer interaction.
    if (this.state !== CustomerOperatorState.idle) {
      throw new Error(CustomerOperatorMsg.startInteractionInvalidCustomerOperatoState);
    }

    // Get Customer from queue.
    const customer = this.getCustomer(customerQueue);

    // Set both Customer and Customer Operator to busy state to idicate that they are interacting.
    this.state = CustomerOperatorState.busy;
    customer.setStateToBusy();
    // Get the id of the Customer, it is needed when creating an order for him.
    this.customerId = customer.getId();

    // Get order from Customer, add it to the Central Order System.
    // Order will be 'readyToPay' after this
    this.order = this.getOrderFromCustomer(customer, COS);

    if (!this.order) {
      customerQueue.increaseSadCustomers();
      customerQueue.decreaseProgressCustomers();
      this.reset();
      return;
    }

    // initate the payment process
    this.initiatePayment(COS, customer, this.order)
      .then(() => {
        // return this.handleAcceptedPayment(COS, customerQueue, customer); // payment was successful
        if (customer.getState() === CustomerStates.happy) {
          return this.handleAcceptedPayment(COS, customerQueue, customer); // payment was successful
        } else {
          return this.handleNegativeFlow(customer, COS, customerQueue, new Error()); // denied or cancelled transaction
        }
      })
      .catch((error: Error) => {
        return this.handleNegativeFlow(customer, COS, customerQueue, error); // something went wrong
      })
      .finally(() => {
        this.reset();
      });
  }

  getId(): string {
    return this.id;
  }

  getState(): CustomerOperatorState {
    return this.state;
  }

  /**
   * Asks Customer for his order. Each product is added in the Central Order System.
   * If the ordered product can't be cooked, a message will be printed, and the process of taking the order continues to the next product.
   * After all the products have been added in the COS, the order is marked as 'readyToPay'.
   * @param customer Customer that will order.
   * @param COS Central Order System.
   */
  private getOrderFromCustomer(customer: Customer, COS: CentralOrderSystem): OrderType | undefined {
    // Customer Operator needs to be in the 'busy' state, meaning the method is called as part of the Customer - Customer Operator flow.
    if (this.state !== CustomerOperatorState.busy) {
      throw new Error(CustomerOperatorMsg.getOrderInvalidCustomerOperatorState);
    }
    // Check if order has been talken already.
    if (this.order) {
      throw new Error(CustomerOperatorMsg.orderAlreadyTaken);
    }

    // Customer Operator - Customer dialog
    this.dialog(CustomerOperatorMsg.dialogGreeting);
    customer.askForMenu();
    this.showMenu();

    let orderIterator: OrderIteratorType;
    let newOrder: OrderType | undefined = undefined; // Use undefined to make sure that at least one product has been added.

    do {
      const menuProducts = this.menu.getProducts(); // Get the names of the products listed in the menu.
      orderIterator = customer.orderProducts(menuProducts); // Pass the names to the Customer to randomly choose a product from the list.
      const { productName, quantity } = orderIterator; // Deconstruct productName and quantity to easily pass them as args.
      newOrder = this.addProductToOrder(COS, productName, quantity, newOrder);
    } while (!orderIterator.done);

    if (!newOrder) {
      this.dialog(CustomerOperatorMsg.dialogNoOrder);
      return newOrder;
    }

    this.dialog(CustomerOperatorMsg.dialogFinalOrder);
    printTable(
      newOrder.entries.map((entry) => ({
        name: entry.product.keys().next().value,
        quantity: entry.product.values().next().value,
      }))
    );

    return COS.setOrderState(newOrder.orderID, OrderState.readyToPay);
  }

  /**
   * Adds a product to the order.
   * Reserves the stock for that product.
   * @param COS Instance of Central Order System
   * @param productName Name of the ordered product.
   * @param productQuantity Ordered quantity.
   * @param order If provided will add the product to that order.
   * @returns The new order, with the product added as an entry.
   *
   * @remarks
   * If method was called without the 'order' param, meaning the order has not been created yet
   * and the product can't be added to the order, not enough stock, the method will return undefined.
   * If method was called with the 'order' param, meaning the order has been created
   * and the product can't be added to the order, not enough stock, the method will return the unmodified order.
   */
  private addProductToOrder(
    COS: CentralOrderSystem,
    productName: string,
    productQuantity: number,
    order?: OrderType
  ): OrderType | undefined {
    if (this.menu.isEnoughProductQuantity(productName, productQuantity)) {
      // There is enough stock to prepare the ordered product.
      this.menu.decreaseProductQuantity(productName, productQuantity);
      this.dialog(
        `${chalk.bold(productQuantity)} '${chalk.bold(productName)}' ${CustomerOperatorMsg.dialogAddToOrder}`
      );
      return this.addOrderEntry(productName, productQuantity, COS, order);
    } else {
      // There is not enough stock to prepare the ordered product.
      this.dialog(`${CustomerOperatorMsg.dialogNoProductQuantity} '${chalk.bold(productName)}'!\n`);
      // Return the initial order, no entry added.
      return order;
    }
  }

  /**
   * Adds a new entry to the order.
   * Should be called only after stock validation.
   *
   * @param productName The name of the ordered product.
   * @param demandedQuantity How many units of the ordered product.
   * @param COS Instance of Central Order System
   * @param order If provided will add entry to that order.
   * @returns The newly created / updated order.
   * @remarks
   * If it's the first product ordered by the Customer it will create a new order and add the product.
   * If it's not the first product ordered by the Customer it will update the order.
   */
  private addOrderEntry(
    productName: string,
    demandedQuantity: number,
    COS: CentralOrderSystem,
    order?: OrderType
  ): OrderType {
    const productPrice = this.menu.getProductPrice(productName);

    if (!this.customerId) {
      throw new Error(CustomerOperatorMsg.addOrderEntryNoOrderId);
    }

    return COS.createOrder(
      {
        productName: productName,
        productQuantity: demandedQuantity,
        productPrice: productPrice,
      },
      this.customerId,
      order?.orderID
    );
  }

  /**
   * Initiates the payment process bythe Customer paying to the Central Order System.
   * 
   * @param COS Instance of Central Order Systems.
   * @param customer Customer that will pay.
   * 
   * @returns A promise that resolves when Customer finishes payment operation.
   */
  private initiatePayment(
    COS: CentralOrderSystem,
    customer: Customer,
    order: OrderType
  ): Promise<void> {
    if (order.state === OrderState.expired) { // order expired before pay
      throw new Error(OrderMessages.expiredBeforePay);
    }
    if (order.state !== OrderState.readyToPay) {  // order not ready to be paid
      throw new Error(CustomerOperatorMsg.initPaymentInvalidOrderState);
    }

    // Customer Operator - Customer chat
    customer.askForBill();
    this.dialog(CustomerOperatorMsg.dialogHandCheck);
    printTable(
      [{
        TransactionAmount: order.amount,
      }]
    );

    // initiate Customer payment
    return customer.payToCos(order, COS);
  }

  /**
   * Calls the logic for when the payment was successful.
   * - Starts the preparation of the products.
   * - Serves the finished products to the Customer.
   * @param COS Instance of Central Order System
   * @param customer Instace of Customer
   */
  private handleAcceptedPayment(
    COS: CentralOrderSystem,
    customerQueue: CustomerQueue,
    customer: Customer
  ): Promise<void> {
    if (!this.order) {
      throw new Error(CustomerOperatorMsg.handleAcceptedPaymentNoOrder);
    }

    // Payment was accepted, set order state to paid;
    this.order = COS.setOrderState(this.order.orderID, OrderState.paid);

    if (this.order.state !== OrderState.paid) {
      throw new Error(CustomerOperatorMsg.handleAcceptedPaymentInvalidOrderState);
    }
    this.dialog(CustomerOperatorMsg.dialogPickUp);
    Util.positiveLog(`${this.name} ${CustomerOperatorMsg.dialogPreparingProcess}`);

    return this.makeOrder(this.order).then((products) => {
      this.state = CustomerOperatorState.busy;
      if (!this.order) {
        throw new Error(CustomerOperatorMsg.makeOrderNoProducts);
      }
      this.order = COS.setOrderState(this.order.orderID, OrderState.done);
      this.serveCustomer(customer, products);
      customerQueue.increaseHappyCustomers();
      customerQueue.decreaseProgressCustomers();
    });
  }

  /**
   * Starts the process of preparing the products ordered by the Customer.
   * @returns A promise that contains a list with all the finished products.
   */
  private async makeOrder(order: OrderType): Promise<Product[]> {
    this.state = CustomerOperatorState.cooking;
    const promiseArray = order.entries.map((entry) => {
      const productName = entry.product.keys().next().value;
      const productQuantity = entry.product.values().next().value;
      if (!productName || !productQuantity) {
        throw new Error(CustomerOperatorMsg.makeOrderNoProducts);
      }
      return this.makeProduct(productName, productQuantity);
    });

    const products: Product[] = [];
    let compoundedPromises: Promise<Product> | undefined;
    for (let i = 0; i < promiseArray.length; i += 1) {
      if (i === 0) {
        compoundedPromises = Promise.resolve(promiseArray[0]);
      } else {
        if (!compoundedPromises) {
          throw new Error('internal');
        }
        compoundedPromises = compoundedPromises.then((res) => {
          products.push(res);
          return promiseArray[i];
        });
      }
    }
    if (!compoundedPromises) {
      throw new Error('internal');
    }
    return compoundedPromises?.then((res) => {
      products.push(res);
      return products;
    });

    // const products: Product[] = [];
    // for (const [key] of order.entries) {
    //   products.push(await this.makeProduct(key));
    // }
    // return products;
  }

  /**
   * Makes a product, simulates preparation time
   * @param name The name of a product from the menu.
   * @returns A promise that contains the finished product.
   */
  private makeProduct(name: string, quantity: number): Promise<Product> {
    const prepTime = this.menu.getPrepTime(name);
    const price = this.menu.getProductPrice(name);
    const ingredients = this.menu.getProductIngredients(name);

    const productRecipe = new Recipe(ingredients, prepTime);

    return Util.wait(prepTime).then(() => {
      Util.positiveLog(`${quantity} '${name}' ${CustomerOperatorMsg.dialogCreated}`);
      return new Product(name, price, quantity, productRecipe);
    });
  }

  /**
   * Gives the finished products to the Customer.
   * @param customer The Customer that will receive the products.
   * @param products The list of products that will be handed to the Customer.
   */
  private serveCustomer(customer: Customer, products: Product[]): void {
    this.dialog(CustomerOperatorMsg.dialogHandProducts);
    customer.accept(products);
  }

  /**
  * Handles all the negative flows.
  *  - Transaction failed because Customer did not have enough coins.
  *  - Transaction failed because transaction ttl expired.
  *  - Order TTL expires.
  *  - Customer TTl expires.
  */
  private async handleNegativeFlow(
    customer: Customer,
    COS: CentralOrderSystem,
    customerQueue: CustomerQueue,
    error: Error
  ): Promise<void> {
    if (!this.order) {
      throw new Error(CustomerOperatorMsg.handleNegativeFlowNoOrder);
    }
    let dialogLine: string;
    dialogLine = `Transaction for ${customer.getName()} failed!`;

    Util.negativeLog(`**${dialogLine}**`);

    if (error.message === OrderMessages.expiredBeforePay) {
      COS.setOrderState(this.order.orderID, OrderState.expired);
      dialogLine = `Order of ${customer.getName()} expired!`;
    }
    // Customer TTL expired
    else if (error.message === CustomerMsg.expiredBeforePay) {
      COS.setOrderState(this.order.orderID, OrderState.abandoned);
      dialogLine = `Client ${customer.getName()} decided to leave early!`;
    } else {
      COS.setOrderState(this.order.orderID, OrderState.abandoned);
    }

    COS.rollback(this.order.orderID);
    this.restoreProductsQuantity(this.order);
    customer.printLeaveMessage();
    customerQueue.decreaseProgressCustomers();
    customerQueue.increaseSadCustomers();
  }

  /**
   * Gets the Customer at the head of the queue.
   * @param customerQueue The queue of customers.
   */
  private getCustomer(customerQueue: CustomerQueue): Customer {
    Util.positiveLog(CustomerOperatorMsg.dialogInteractionStarted);
    return customerQueue.dequeue();
  }

  /**
   * Resets Customer Operator state after flow ends.
   */
  private reset(): void {
    this.state = CustomerOperatorState.idle;
    this.order = undefined;
  }

  /**
   * Iterates over the ordered products and reverts the quantity of each product.
   * Intended to be used if the order does not get to the cooking step and quantity needs to be rolledback.
   */
  private restoreProductsQuantity(order: OrderType): void {
    order.entries.forEach((entry) => {
      const productName = entry.product.keys().next().value;
      const productQuantity = entry.product.values().next().value;

      if (!productName) {
        throw new Error(CustomerOperatorMsg.restoreQuantityNoProductName);
      }
      if (!productQuantity) {
        throw new Error(CustomerOperatorMsg.restoreQuantityNoProductQuantity);
      }

      this.menu.increaseProductQuantity(productName, productQuantity);
    });
    this.dialog(CustomerOperatorMsg.dialogRestoreQuantity);
  }

  private showMenu(): void {
    this.dialog(CustomerOperatorMsg.dialogShowMenu);
    this.menu.displayMenu(this.menuTemplate);
  }

  private dialog(message: string): void {
    console.log(`${chalk.bgMagenta(this.name)}: ${message}`);
  }
}
