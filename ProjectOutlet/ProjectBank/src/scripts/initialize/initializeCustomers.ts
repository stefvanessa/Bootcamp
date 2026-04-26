import { IssuerBank } from "../../bank";
import { BankCustomer } from "../../customer";
import { createCustomer, doCustomerOrder, getRandomNumber } from "../../helpers";
import { CustomerConstructorInfo } from "../../types";
import { CUSTOMERS_NUMBER, MAX_CUSTOMER_ORDER_PRICE, MIN_CUSTOMER_ORDER_PRICE } from "./config";
import { faker } from '@faker-js/faker';
import { issueCard } from "./initializeInstances";
import { Product } from "../../mocks";
import { EMPTY_STRING } from "../../const";

/**
* Initializes Customer instances.
* 
* @returns Initialized Customer list with CUSTOMERS_NUMBER number of customers.
*/
// export function initializeCustomers(): BankCustomer[] {
export async function initializeCustomers(issuerBanks: IssuerBank[], customConstructor?: Function): Promise<BankCustomer[]> {
    const customers: BankCustomer[] = [];
    let createdCustomers: number = 0;

    while (createdCustomers < CUSTOMERS_NUMBER) {
        // intialize new Customer
        const customer = await initializeCustomer(issuerBanks);
        // add Customer to list
        customers.push(customer);
        // increment created Customer count
        createdCustomers += 1;
    }

    return customers;
}

/**
* Creates a Customer with an issued Card and a placed Order.
* 
* @returns Initialized Customer list with CUSTOMERS_NUMBER number of customers.
*/
export async function initializeCustomer(issuerBanks: IssuerBank[], customConstructor?: Function): Promise<BankCustomer> {
    // randomize Issuer Bank that issues the Card to Customer
    const cardIssuerBank: IssuerBank = issuerBanks[Math.floor(Math.random() * issuerBanks.length)]!;
    // create new Customer info
    const customerInfo: CustomerConstructorInfo = {
        name: faker.person.fullName(),
        age: faker.number.int({ min: 1, max: 100 })
    };
    // create new Customer
    const newCustomer = createCustomer(customerInfo);
    // issue Card tp Customer
    await issueCard(cardIssuerBank, newCustomer);
    // mock Customer Order
    const mockProduct = new Product({ name: EMPTY_STRING, price: getRandomNumber(MIN_CUSTOMER_ORDER_PRICE, MAX_CUSTOMER_ORDER_PRICE) });
    doCustomerOrder(newCustomer, mockProduct);

    return newCustomer;
}