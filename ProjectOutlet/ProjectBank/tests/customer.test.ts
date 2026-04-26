console.log = function () { }
import { test, expect, describe, beforeAll, afterEach, jest } from '@jest/globals';
import { Order, Outlet, Product } from '../src/mocks';
import { BANK_ACQUIRERER, BANK_ISSUER, bankAIssuerInfo, defaultCustomerInfo, defaultCardConstructorInfo, defaultTransactionInfo, EMPTY_STRING, keyboard, CARD_TYPE_PREMIUM, bankDAcquirererInfo } from '../src/const';
import { BankCustomer } from '../src/customer';
import { CustomerStates, TransactionStatuses } from '../src/enums';
import { BillType, CardAccountInfo } from '../src/types';
import { AcquirererBank, BankFactory, IssuerBank } from '../src/bank';
import { initializeGlobalBanksMaps } from '../src/scripts';
import { delay } from '../src/helpers';
import { Transaction } from '../src/transaction/transaction';

let customer: BankCustomer;
let initialCustomerOrder: Order;

let product: Product;

let mockTransaction: Transaction;

let outlet: Outlet;

let bankFactory: BankFactory;
let bankAIssuerBank: IssuerBank;
let raiffesienAcquirererBank: AcquirererBank;

let spy;

const mockBill: BillType = {
    transaction: EMPTY_STRING
};

beforeAll(async () => {
    initializeGlobalBanksMaps();

    customer = new BankCustomer(defaultCustomerInfo);
    initialCustomerOrder = customer.getOwnOrder();

    product = new Product(keyboard);

    mockTransaction = new Transaction(defaultTransactionInfo);

    outlet = new Outlet(EMPTY_STRING);

    bankFactory = BankFactory.getInstance();
    bankAIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankAIssuerInfo) as IssuerBank);
    raiffesienAcquirererBank = (await bankFactory.createBank(BANK_ACQUIRERER, bankDAcquirererInfo) as AcquirererBank);

    const cardAccountInfo: CardAccountInfo = {
        customer: customer,
        cardType: CARD_TYPE_PREMIUM,
        cardInfo: defaultCardConstructorInfo
    };
    await bankAIssuerBank.createCardAccount(cardAccountInfo);
    await raiffesienAcquirererBank.createPoSAccount(outlet);
});

describe('Customer ', () => {
    test('orders Products', () => {
        // check customer order initially has no products
        expect(initialCustomerOrder.entry.products.size).toBe(0);

        // customer orders
        customer.order(product);

        // check customer order has the ordered product
        const updatedCustomerOrder = customer.getOwnOrder();
        expect(updatedCustomerOrder.entry.products.size).toBe(1);
        expect(updatedCustomerOrder.entry.products.get(product)).toBe(1);
    });

    test('is happy after successful payment', async () => {
        // check initial customer state
        expect(customer.getState()).toBe(CustomerStates.idle);

        // mock approved transction and bill
        mockTransaction.setStatus(TransactionStatuses.approved);
        const mockBill: BillType = { transaction: mockTransaction.toJSON() };

        // mock outlet payment method to return sample bill
        jest.spyOn(outlet, 'pay').mockImplementation(async () => mockBill);

        // customer initiates payment
        await customer.pay(outlet);

        // check customer state was updated correctly
        expect(customer.getState()).toBe(CustomerStates.happy);
    });

    test('is sad after denied payment', async () => {
        // check initial customer state
        expect(customer.getState()).toBe(CustomerStates.idle);

        // mock approved transction and bill
        mockTransaction.setStatus(TransactionStatuses.denied);
        const mockBill: BillType = { transaction: mockTransaction.toJSON() };

        // mock outlet payment method to return sample bill
        jest.spyOn(outlet, 'pay').mockImplementation(async () => mockBill);

        // customer initiates payment
        await customer.pay(outlet);

        // check customer state was updated correctly
        expect(customer.getState()).toBe(CustomerStates.sad);
    });

    test('leaves and cancels payment if TTL expires', async () => {
        // mock small Customer TTL so they leave before payment operation is done
        customer['TTL'] = 1;

        spy = jest.spyOn(customer as any, 'leave');

        jest.spyOn(outlet, 'pay').mockImplementation(async () => {
            await delay(500);
            return mockBill;
        });
        expect(spy).not.toHaveBeenCalled();

        // try to pay and check that customer leaves before payment is done
        await customer.pay(outlet);

        expect(spy).toHaveBeenCalledTimes(1);
    });
});

afterEach(() => {
    jest.restoreAllMocks();

    customer['setState'](CustomerStates.idle);

    jest.useRealTimers();
});