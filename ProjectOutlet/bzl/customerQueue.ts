// CLASSES
import { Customer, Util } from '.';
// CONFIG
import { MAX_CUSTOMERS } from '../config/config';
// TYPES
import { BaseCustomerType, ValidationType } from '../config/types';
// CONTRACTS
import { CustomerQueueStatisticsTemplate } from '../config/interfaces';
// ENUMS
import { ValidationStatus } from '../config/enums';
// ERRORS
import { CustomerQueueMsg } from '../config/messages';
import { CustomerStates } from '../ProjectBank/src/enums';
import { CustomerConstructorInfo } from '../ProjectBank/src/types';

import { faker } from '@faker-js/faker';

export class CustomerQueue {
  private customers: Customer[] = [];
  private count: number = 0; // queue is initially empty
  private maxSize: number = MAX_CUSTOMERS;
  private totalCustomers: number = 0;
  private sadCustomers: number = 0;
  private happyCustomers: number = 0;
  private progressCustomers: number = 0;
  private queueCustomers: number = 0;

  public getCustomers() {
    return this.customers;
  }

  /**
   * Creates a queue of customers.
   * @param customers List of customers that will be added to the queue.
   *
   * If 'customers' argument is not provided, the created queue will be empty.
   * New customers can be added using enqueue method.
   *
   * The order of the customers will be the following:
   * - the first customer in the given array will be at the head of the queue;
   * - the last customer in the given array will be at the tail of the queue.
   *
   * @throws If 'customers' is an empty array.
   * @throws If 'customers' length exceeds the max size of the customers.
   */
  constructor(customers?: BaseCustomerType[]) {
    // Checks if an array was provided and populates the queue with customer instances.
    if (customers) {
      const validation = this.validateConstructor(customers);

      if (validation.status === ValidationStatus.succes) {
        customers.forEach((customer) => {
          const newCustomerInfo: CustomerConstructorInfo = {
            name: faker.person.fullName(),
            age: faker.number.int({ min: 1, max: 100 })
          };
          this.enqueue(new Customer(newCustomerInfo));
        });
      } else {
        throw new Error(validation.message);
      }
    }

    // This might not a good idea.
    // setInterval is not removed after instance is 'destroyed'
    // clearInterval() needs to be called but js does not provide a destructor.
    // setInterval(this.revalidateQueue, this.revalidationInterval);
  }

  /**
   * Adds a new Customer at the tail of the queue.
   *
   * @param customer Will be added at the tail of the queue.
   * @throws If the new Customer has an identical id with any Customer already in the queue.
   * @remarks If the max size of the queue would be exceeded by adding the new Customer,
   * he will not be added and a message will be printed.
   * 
   * @returns Boolean indicating if Customer was added to queue or not.
   */
  enqueue(customer: Customer): boolean {
    const validation = this.validateEnqueue(customer);

    if (validation.status === ValidationStatus.succes) {
      this.customers.push(customer);
      this.count += 1;
      this.totalCustomers += 1; // increase total number of Customers
      this.queueCustomers += 1; // increase number of Customers waiting in the queue

      return true;
    } else if (validation.message === CustomerQueueMsg.enqueueMaxSizeExceeded) {
      // max. queue size has been reached, Customer will not be added
      Util.negativeLog(validation.message);

      return false;
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * Removes and returns the Customer sitting at the head of the queue.
   *
   * @returns The Customer at the head of the queue.
   * @throws If the queue is empty.
   */
  dequeue(): Customer {
    const nextCustomer = this.customers.shift();

    if (nextCustomer === undefined) {
      throw new Error(CustomerQueueMsg.dequeueEmpty);
    }

    this.count -= 1;
    // remove Customer from waiting count and add it to progress count.
    // increase progress count here because 'dequeue' is called when Customer - Customer Operator interaction starts
    this.queueCustomers -= 1;
    this.increaseProgressCustomers();
    return nextCustomer;
  }

  /**
   * Checks if the queue is empty.
   * @returns
   * - True if the queue if empty.
   * - False if the queue is not empty.
   */
  isEmpty(): boolean {
    return !this.count;
  }

  /**
   * Removes the Customers with expired TTL.
   */
  revalidateQueue(): void {
    this.customers = this.customers.filter((customer) => {
      if (customer.getState() === CustomerStates.idle) {
        // Customer TTL has not expired, leave him in the queue.
        return true;
      } else if (customer.getState() === CustomerStates.expired) {
        // Customer TTL has expired, remove him from the queue.
        Util.negativeLog(`${customer.getName()} ${CustomerQueueMsg.revalidationSuccess}`);
        // Customer left while waiting in the queue, add him to the sad counter
        this.increaseSadCustomers();
        this.queueCustomers -= 1;
        return false;
      } else {
        // Customer is in the queue but is not in 'indle' or 'expired' state.
        // Something bad happened with the internal logic, stop the execution.
        throw new Error(CustomerQueueMsg.revalidationInternal);
      }
    });

    this.count = this.customers.length;
  }

  /**
   * @returns Information about Customers:
   * - totalCustomers: Total number of Customers that visited the outlet;
   * - queueCustomers: Number of Customers that are waiting in the queue;
   * - progressCustomers: Number of Customers that are interacting with a Customer Operator;
   * - sadCustomers: Number of Customer that did not receive the ordered products;
   * - happyCustomers: Number of Customers that did receive the ordered products;
   */
  monitorStatistics(): CustomerQueueStatisticsTemplate {
    return {
      totalCustomers: this.totalCustomers,
      queueCustomers: this.queueCustomers,
      progressCustomers: this.progressCustomers,
      sadCustomers: this.sadCustomers,
      happyCustomers: this.happyCustomers,
    };
  }

  /**
   * @returns The number of Customers waiting in the queue.
   */
  getCount(): number {
    return this.count;
  }

  /**
   *
   * @param amount Amount to increase sad Customers with, defaults to 1
   */
  increaseSadCustomers(amount = 1): void {
    this.sadCustomers += amount;
  }

  /**
   *
   * @param amount Amount to increase happy Customers with, defaults to 1
   */
  increaseHappyCustomers(amount = 1): void {
    this.happyCustomers += amount;
  }

  /**
   *
   * @param amount Amount to increase progress Customers with, defaults to 1
   */
  increaseProgressCustomers(amount = 1): void {
    this.progressCustomers += amount;
  }

  /**
   *
   * @param amount Amount to decrease progress Customers with, defaults to 1
   */
  decreaseProgressCustomers(amount = 1): void {
    this.progressCustomers -= amount;
  }

  /**
   * Checks that the argument of the constructor is valid.
   * This means that:
   * - 'customers':
   *    - Must not be empty. A customer queue must have at least 1 Customer;
   *    - Must not exceed the maxim size of the queue.
   * @param customers Customers that will populate the customer queue.
   */
  private validateConstructor(customers: BaseCustomerType[]): ValidationType {
    // check for empty array
    if (customers.length === 0) {
      return {
        message: CustomerQueueMsg.creationNoCustomers,
        status: ValidationStatus.fail,
      };
    }

    // numer of customers must not exceed the max size of the queue
    if (customers.length > this.maxSize) {
      return {
        message: CustomerQueueMsg.creationMaxSizeExceeded,
        status: ValidationStatus.fail,
      };
    }

    return {
      message: CustomerQueueMsg.createSuccess,
      status: ValidationStatus.succes,
    };
  }

  /**
   * Checks that the argument of the enqueue method is valid.
   * This means that:
   * - 'customer':
   *    - Must not have an identical id with any Customer already in the queue.
   * - The max size of the queue must not be exceeded by adding the new Customer.
   * - The size of the queue after adding the Customer must not exceed the maximum size of the queue.
   */
  private validateEnqueue(customer: Customer): ValidationType {
    if (this.count === this.maxSize) {
      return {
        message: CustomerQueueMsg.enqueueMaxSizeExceeded,
        status: ValidationStatus.fail,
      };
    }

    if (Util.checkDuplicate([...this.customers, customer], 'getId')) {
      return {
        message: CustomerQueueMsg.enqueueDuplicateIdsForCustomers,
        status: ValidationStatus.fail,
      };
    }

    return {
      message: CustomerQueueMsg.enqueueSuccess,
      status: ValidationStatus.succes,
    };
  }
}
