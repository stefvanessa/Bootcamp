// CLASSES
import { Util, Product, CentralOrderSystem } from '.';
// TYPES
import { OrderIteratorType, OrderType, ValidationType } from '../config/types';
// ENUMS
import { CustomerState, ValidationStatus } from '../config/enums';
import { OrderRange } from '../config/config';
// ERRORS
import { CustomerMsg } from '../config/messages';
// THIRD PARTY
import _ from 'lodash';
import chalk from 'chalk';
import { printTable } from 'console-table-printer';
import { CustomerStates } from '../ProjectBank/src/enums';
import { consoleLogRed, consoleLogYellow } from '../ProjectBank/src/const';
import { BillType, CustomerConstructorInfo } from '../ProjectBank/src/types';
import { BankCustomer } from '../ProjectBank/src/customer';

export class Customer extends BankCustomer {
  private operatorState: CustomerState = CustomerState.idle;
  private numberOfProductsToOrder: number;
  private orderProgress: number = 1; // order starts with the first product;

  constructor(customerInfo: CustomerConstructorInfo) {
    super(customerInfo);

    this.numberOfProductsToOrder = Util.getRandomIntInclusive(OrderRange.min, OrderRange.max);

    if (this.numberOfProductsToOrder < 1) {
      throw new Error(CustomerMsg.invalidNumberOfProductsToOrder);
    }
  }

  /**
   * Starts a payment with card data.
   * First method to call when initiating a payment.
   * 
   * Customer leaves and cancels payment after their TTL expires.
   *
   * @param outlet - Outlet in which the payment is made.
   * 
   * @returns Promise with void value. Customer accepts received Bill at the end of payment.
   */
  public async payToCos(order: OrderType, cos: CentralOrderSystem): Promise<void> {
    console.log(consoleLogYellow, "[>] Customer " + this.getName() + " initiated payment.");

    // customer leaves after TTL expires
    let leaveTimeout = setTimeout(() => {
      this.setState(CustomerStates.expired);
      this.leave();
    }, this.getTTL());

    try {
      // update Customer state
      this.setState(CustomerStates.inProgress);

      // get Customer Card
      const customerCard = this.getCard();

      // pay to Outlet
      const bill: BillType = await cos.pay(customerCard, order.amount, this.cancelSignal);

      this.acceptBill(bill);
    } catch (e) {
      this.setState(CustomerStates.sad);
      console.log(consoleLogRed, (e as Error).message);
    } finally {
      // clear the cancel payment scheduled if payment completed before the Customer left
      clearTimeout(leaveTimeout);
    }
  }

  /**
   * Method that randomly chooses one product from a list of products.
   * It is intended to be called until the 'done' prop on the returned object is true.
   * @param products List containing the products on the menu.
   * @returns An interator object that contains the chosen product and a prop that specifies if the customer wants to order more products.
   */
  orderProducts(products: string[]): OrderIteratorType {
    const validation = this.validateOrder(products);

    if (validation.status === ValidationStatus.succes) {
      // Creates a new array that contains a random permutation of the 'products' array.
      // Pick the first element of the permutation as the randomly selected product to order.
      const randomProductName = _.shuffle(products)[0];

      this.dialog(`${chalk.bold(1)} '${chalk.bold(randomProductName)}`);

      const order: OrderIteratorType = {
        productName: randomProductName,
        done: false,
        quantity: 1,
      };

      // Last item that the Customer wanted to order, mark the order as done.
      if (this.orderProgress === this.numberOfProductsToOrder) {
        order.done = true;
      }

      this.orderProgress += 1;

      return order;
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * Accepts the finished products.
   * Triggers Customer leave action.
   */
  accept(products: Product[]): void {
    printTable(
      products.map((product) => ({
        name: product.getName(),
        price: product.getPrice(),
        quantity: product.getQuantity(),
      }))
    );
    this.dialog(CustomerMsg.thankForProducts);
    this.printLeaveMessage();
  }

  /**
   * Prints a goodbye message.
   */
  printLeaveMessage(): void {
    Util.positiveLog(`${this.getName()} ${CustomerMsg.leave}`);
  }

  askForMenu(): void {
    this.dialog(CustomerMsg.askForMenu);
  }

  askForBill(): void {
    this.dialog(CustomerMsg.askForCheck);
  }

  /**
   * Sets the state of the customer to 'busy'.
   */
  setStateToBusy(): void {
    this.operatorState = CustomerState.busy;
  }

  private dialog(message: string): void {
    console.log(`${chalk.bgBlue(this.getName())}: ${message}`);
  }

  /**
   * Checks that the argument of the order method is valid and Customer is in the right state to order.
   * This means that:
   * - 'products':
   *    - Must not be empty. Must have at least 1 product.
   * - Customer needs to be in the 'busy' state.
   * - 'orderProgress' property must be <= numberOfProductsToOrder.
   * If 'orderProgress' is not <= numberOfProductsToOrder that means that the Customer has already asked for his order.
   * @param products List of products the Customer can order.
   */
  private validateOrder(products: string[]): ValidationType {
    if (!products.length) {
      return {
        status: ValidationStatus.fail,
        message: CustomerMsg.noProducts,
      };
    }
    if (this.operatorState !== CustomerState.busy) {
      return {
        status: ValidationStatus.fail,
        message: CustomerMsg.invalidCustomerState,
      };
    }
    if (this.orderProgress > this.numberOfProductsToOrder) {
      return {
        status: ValidationStatus.fail,
        message: CustomerMsg.orderIsDone,
      };
    }
    return {
      status: ValidationStatus.succes,
      message: CustomerMsg.positiveOrder,
    };
  }
}
