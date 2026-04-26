// CLASSES
import { CentralOrderSystem, CustomerOperator, CustomerQueue, Util } from '.';
// CONFIG
import { MAX_CUSTOMER_OPERATORS, MIN_CUSTOMER_OPERATORS } from '../config/config';
// TYPES
import { ValidationType } from '../config/types';
// CONTRACTS
import { CustomerOperatorPoolStatisticsTemplate } from '../config/interfaces';
//ENUMS
import { CustomerOperatorState, ValidationStatus } from '../config/enums';
// ERRORS
import { CustomerOperatorPoolMsg } from '../config/messages';
import chalk from 'chalk';

export class CustomerOperatorPool {
  private minCustomerOperators: number = MIN_CUSTOMER_OPERATORS;
  private maxCustomerOperators: number = MAX_CUSTOMER_OPERATORS;

  private customerOperators: CustomerOperator[] = [];
  private count: number = 0; // pool is initially empty

  /**
   * Adds a new Customer Operator to the pool.
   * @param customerOperator Customer Operator to be added to the pool.
   * @throws If the new Customer Operator has an identical id with any Customer Operator already in the pool.
   * @remarks If the max size of the pool would be exceeded by adding the new Customer Operator,
   * he will not be added and a message will be printed.
   */
  add(customerOperator: CustomerOperator): void {
    const validation = this.validateAdd(customerOperator);

    if (validation.status === ValidationStatus.succes) {
      this.customerOperators.push(customerOperator);
      this.count += 1;
    } else if (validation.message === CustomerOperatorPoolMsg.addMaxSizeExceeded) {
      Util.negativeLog(validation.message);
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * Removes a Customer Operator from the pool.
   * @param customerOperatorId Id of the Customer Operator that will be removed.
   * @param reason Short reason for removing the Customer Operator.
   */
  remove(customerOperatorId: string, reason: string): void {
    if (this.count === this.minCustomerOperators) {
      throw new Error(CustomerOperatorPoolMsg.removeMinLimit);
    }

    this.customerOperators = this.customerOperators.filter(
      (customerOperator) => customerOperator.getId() !== customerOperatorId
    );

    if (this.customerOperators.length === this.count) {
      throw new Error(CustomerOperatorPoolMsg.notFound);
    }

    this.count = this.customerOperators.length;
    console.log(reason);
    console.log(CustomerOperatorPoolMsg.removeSuccess);
  }

  /**
   * @returns Number of Customer Operators in the pool.
   */
  getCount(): number {
    return this.count;
  }

  /**
   * Finds a free Customer Operator to serve the next Customer in queue.
   * This will start the process of serving the Customer that waits at the head of the queue.
   */
  getCustomerOperatorToServe(
    customerQueue: CustomerQueue,
    COS: CentralOrderSystem,
  ): void {
    if (this.count === 0) {
      throw new Error(CustomerOperatorPoolMsg.noCustomerOperator);
    }
    const idleCustomerOperator = this.customerOperators.find(
      (customerOperator) => customerOperator.getState() === CustomerOperatorState.idle
    );

    if (!idleCustomerOperator) {
      console.log(chalk.red.bold(CustomerOperatorPoolMsg.noFreeCustomerOperator));
      return;
    }
    idleCustomerOperator.startCustomerInteraction(customerQueue, COS);
  }

  /**
   * @returns Information about Customer Operators:
   * - activeCustomerOperators: Total number of Customers that visited the outlet;
   * - inactiveCustomerOperators: Number of Customers that are waiting in the queue;
   */
  monitorStatistics(): CustomerOperatorPoolStatisticsTemplate {
    const activeCustomerOperators = this.customerOperators.reduce(
      (acc, customerOperator) => (customerOperator.getState() !== CustomerOperatorState.idle ? acc + 1 : acc),
      0
    );

    const inactiveCustomerOperators = this.customerOperators.reduce(
      (acc, customerOperator) => (customerOperator.getState() === CustomerOperatorState.idle ? acc + 1 : acc),
      0
    );

    return { activeCustomerOperators, inactiveCustomerOperators };
  }

  /**
   * Checks that the argument of the add method is valid.
   * This means that:
   * - 'customerOperator':
   *    - Must not have an identical id with any Customer Operator already in the pool.
   * - The size of the pool after adding the Customer Operator must not exceed the maximum size of the pool.
   */
  private validateAdd(customerOperator: CustomerOperator): ValidationType {
    if (this.count === this.maxCustomerOperators) {
      return {
        message: CustomerOperatorPoolMsg.addMaxSizeExceeded,
        status: ValidationStatus.fail,
      };
    }

    if (Util.checkDuplicate([...this.customerOperators, customerOperator], 'getId')) {
      return {
        message: CustomerOperatorPoolMsg.addDuplicateIds,
        status: ValidationStatus.fail,
      };
    }

    return {
      message: CustomerOperatorPoolMsg.addSuccess,
      status: ValidationStatus.succes,
    };
  }
}
