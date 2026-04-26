import chalk from "chalk";
import { BankCustomer } from "../customer";
import { Product } from "../mocks";
import { CustomerConstructorInfo } from "../types";

/**
 * Creates a Customer with a given name and age.
 */
export function createCustomer(customerInfo: CustomerConstructorInfo) {
    const customer = new BankCustomer(customerInfo);
    console.log("[>] Created new Customer with name " + customer.getName() + " and age " + customer.getAge() + ".");

    return customer;
}

/**
 * Customer orders products.
 */
export function doCustomerOrder(customer: BankCustomer, product: Product) {
    customer.order(product);
    console.log(chalk.blue.bgBlack("[>] Customer " + customer.getName() + " ordered a Product with price " + product.getPrice() + "."));
}