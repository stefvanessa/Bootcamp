import { CentralOrderSystem } from '../bzl/CentralOrderSystem';
import { Order } from '../bzl/Order';
import { PaymentSystem } from '../bzl/PaymentSystem';
import { Transaction } from '../bzl/Transaction';
import { Wallet } from '../bzl/Wallet';
import { DefaultOrder } from '../config/outletWallet';
import {
  OrderState,
} from '../config/enums';
import { ProductType } from '../config/types';
import { DEFAULT_TTL } from '../config/config';

const ORDER_AMOUNT = 60;
const UPDATED_ORDER_AMOUNT = 160;

let centralOrderSystem: CentralOrderSystem;
let paymentSystem: PaymentSystem;
let order: Order;
let transaction: Transaction;
const customer2ID = 'customer2-ID';
const products: ProductType = {
  productName: 'Burger',
  productQuantity: 2,
  productPrice: 30,
};
const walletTo: Wallet = new Wallet(
  { holderID: 'holder1', holderName: 'Holder 1' },
  new Map([['coin', 100]])
);
const walletFrom: Wallet = new Wallet(
  { holderID: 'holder1', holderName: 'Holder 1' },
  new Map([['coin', 100]])
);

jest.mock('../bzl/PaymentSystem', () => {
  return {
    PaymentSystem: jest.fn().mockImplementation(() => ({
      transactions: [],
      createTransaction: jest.fn(),
    })),
  };
});

let mockCreateTransaction: jest.Mock;

beforeEach(() => {
  order = new Order('Customer1-ID');
  centralOrderSystem = new CentralOrderSystem();
  paymentSystem = new PaymentSystem();
  centralOrderSystem.orders.push(order);
  transaction = new Transaction(walletTo, walletFrom, 100);

  const paymentSystemMockInstance = new (jest.requireMock(
    '../bzl/PaymentSystem'
  ).PaymentSystem)();
  mockCreateTransaction = paymentSystemMockInstance.createTransaction as jest.Mock;
  mockCreateTransaction.mockResolvedValue(
    new Transaction(walletTo, walletFrom, 100)
  );
});

describe('should create a new order', () => {
  it('should return info about the order  ', () => {
    jest.useFakeTimers();
    const newOrder = centralOrderSystem.createOrder(products, customer2ID);
    expect(newOrder.customerID).toBe('customer2-ID');
    expect(newOrder.amount).toBe(ORDER_AMOUNT);
    expect(newOrder.state).toBe(OrderState.inProgress);
  });

  it('should create a new order if order id is new', () => {
    jest.useFakeTimers();

    order.setState(OrderState.new);
    const mockCreateOrder = jest.spyOn(DefaultOrder, 'createOrder');
    centralOrderSystem.createOrder(products, 'customer2');

    expect(mockCreateOrder).toHaveBeenCalledWith(
      new Map([['Burger', 2]]),
      'customer2',
      ORDER_AMOUNT
    );
  });

  it('should calculate the total amount of the order', () => {
    const mockCalculateAmount = jest.spyOn(
      centralOrderSystem,
      'calculateAmount'
    );
    jest.useFakeTimers();

    centralOrderSystem.createOrder(products, 'customer2');
    expect(mockCalculateAmount).toHaveBeenCalledWith(products);
  });

  it('should add a new entry if order id exists already', () => {
    order.setState(OrderState.inProgress);

    const mockAddEntry = jest.spyOn(order, 'addEntry');
    centralOrderSystem.createOrder(products, customer2ID, order.getOrderID());

    expect(mockAddEntry).toHaveBeenCalled();
    expect(mockAddEntry).toHaveBeenCalledWith(
      new Map([[products.productName, products.productQuantity]])
    );
  });

  it('should set state to expired after TTL', () => {
    jest.useFakeTimers();
    // time to live of an order
    const ttl = DEFAULT_TTL.order;

    const products1 = {
      productName: 'Product 2',
      productQuantity: 2,
      productPrice: 20,
    };
    const createdOrder = centralOrderSystem.createOrder(products1, customer2ID);
    const orderId = createdOrder.orderID;

    // fast-forward all timers with specified time in ms
    jest.advanceTimersByTime(ttl);

    const updatedOrder = centralOrderSystem.getOrder(orderId);
    expect(updatedOrder.state).toBe(OrderState.expired);
  });
});

describe('should rollback the order', () => {
  it('should remove all entries in order', () => {
    centralOrderSystem.rollback(
      order.getOrderID(),
      // RollbackReason.clientExpired
    );
    expect(order.entries).toStrictEqual([]);
    expect(order.amount).toBe(0);
  });

  // it('should set the state to abandoned when client ttl expires', () => {
  //   order['state'] = OrderState.inProgress;

  //   centralOrderSystem.rollback(
  //     order.getOrderID(),
  //     RollbackReason.clientExpired
  //   );
  //   expect(order.getState()).toBe(OrderState.abandoned);
  // });

  // it('should set the state to expired when order ttl expires', () => {
  //   order['state'] = OrderState.inProgress;

  //   centralOrderSystem.rollback(
  //     order.getOrderID(),
  //     RollbackReason.orderExpired
  //   );
  //   expect(order.getState()).toBe(OrderState.expired);
  // });

  // it('should set the state to abandoned when transaction ttl expires', () => {
  //   centralOrderSystem.rollback(
  //     order.getOrderID(),
  //     RollbackReason.transactionExpired
  //   );
  //   expect(order.getState()).toBe(OrderState.abandoned);
  // });

  // it('should throw error if the order has already been completed', () => {
  //   order['state'] = OrderState.done;
  //   expect(
  //     centralOrderSystem.rollback(
  //       order.getOrderID(),
  //       RollbackReason.clientExpired
  //     )
  //   ).toBe(OrderMessages.rollback);
  // });
});

describe('should place the payment for an order', () => {
  const mockTransaction = {
    getTransactionID: jest.fn().mockReturnValue('trans123'),
    amount: 100,
  };
});

describe('should calculate the total amount of the order', () => {
  it('should return the total amount of the new order', () => {
    const product1 = {
      productName: 'Burger',
      productQuantity: 2,
      productPrice: 30,
    };
    expect(centralOrderSystem.calculateAmount(product1)).toBe(ORDER_AMOUNT);
  });

  it('should increase the amount if the order already exists', () => {
    const product1 = {
      productName: 'Burger',
      productQuantity: 2,
      productPrice: 30,
    };
    const existingOrder = new Order('customer1', 100);
    expect(centralOrderSystem.calculateAmount(product1, existingOrder)).toBe(
      UPDATED_ORDER_AMOUNT
    );
  });
});
