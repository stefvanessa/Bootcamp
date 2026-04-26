import chalk from 'chalk';
import {
  Customer,
  CustomerOperatorPool,
  CustomerQueue,
  Menu,
  Product,
  Recipe,
  PaymentSystem,
  CustomerOperator,
  CentralOrderSystem,
  Register,
  Monitor,
} from '../bzl';
import {
  BASE_MENU,
  MIN_CUSTOMER_OPERATORS,
} from './config';
import { CustomerConstructorInfo } from '../ProjectBank/src/types';
import { CUSTOMERS_NUMBER, issueCard } from '../ProjectBank/src/scripts';

import { faker } from '@faker-js/faker';
import { IssuerBank } from '../ProjectBank/src/bank';

export function initMenu(): Menu {
  const products = BASE_MENU.map((baseProduct) => {
    const recipe = new Recipe(baseProduct.ingredients, baseProduct.prepTime);
    return new Product(baseProduct.name, baseProduct.price, baseProduct.quantity, recipe);
  });
  const menu = new Menu(products);
  console.log('Menu created successfully!\n');
  return menu;
}
export function initCustomerQueue(): CustomerQueue {
  const customerQueue = new CustomerQueue();
  console.log('Customer queue created successfully!\n');
  return customerQueue;
}
export function initCustomerOperatorPool(menu: Menu): CustomerOperatorPool {
  const newCustomerOperatorPool = new CustomerOperatorPool();
  for (let i = 1; i <= MIN_CUSTOMER_OPERATORS; i += 1) {
    const newCustomerOperator = new CustomerOperator(menu, `CUSTOMER OPERATOR #${i}`);
    newCustomerOperatorPool.add(newCustomerOperator);
  }
  console.log('Customer operator pool created successfully!');
  console.log(`Number of Customer Operators in the pool: ${chalk.bold.yellow(newCustomerOperatorPool.getCount())}\n`);
  return newCustomerOperatorPool;
}
export function intiCentralOrderSystem(): CentralOrderSystem {
  const centralOrderSystem = new CentralOrderSystem();
  console.log('Central order system created successfully!\n');
  return centralOrderSystem;
}
export function initPaymentSystem(): PaymentSystem {
  const paymentSystem = new PaymentSystem();
  console.log('Payment system created successfully!\n');
  return paymentSystem;
}
/**
 * Creates a new Customer and Issuer Bank issues a Card to them.
 * 
 * @param issuerBanks - Issuer Banks list from which to randomly choose a bank to issue Card to Customer.
 * 
 * @returns Promise with the intiialized Customer.
 */
export async function initRandomCustomer(issuerBanks: IssuerBank[]): Promise<Customer> {
  const cardIssuerBank: IssuerBank = issuerBanks[Math.floor(Math.random() * issuerBanks.length)]!;
  const newCustomerInfo: CustomerConstructorInfo = {
    name: faker.person.fullName(),
    age: faker.number.int({ min: 1, max: 100 })
  };

  const newCustomer = new Customer(newCustomerInfo);

  // issue a Card to a Customer
  await issueCard(cardIssuerBank, newCustomer);

  console.log(`${chalk.bold.black.bgGreen('New customer')}: ${chalk.bold.yellow(newCustomer.getName())}\n`);

  return newCustomer;
}
/**
* Initializes Customer instances.
* 
* @returns Initialized Customer list with CUSTOMERS_NUMBER number of customers.
*/
// export function initializeCustomers(): BankCustomer[] {
export async function initializeCustomers(issuerBanks: IssuerBank[]): Promise<Customer[]> {
    const customers: Customer[] = [];
    let createdCustomers: number = 0;

    while (createdCustomers < CUSTOMERS_NUMBER) {
        // intialize new Customer
        const customer = await initRandomCustomer(issuerBanks);
        // add Customer to list
        customers.push(customer);
        // increment created Customer count
        createdCustomers += 1;
    }

    return customers;
}
export function initRegister(): Register {
  return new Register();
}
export function initMonitor(): Monitor {
  return new Monitor('statistics-monitor');
}
