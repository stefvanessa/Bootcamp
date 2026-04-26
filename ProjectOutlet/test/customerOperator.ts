import { CentralOrderSystem, Customer, CustomerOperator, CustomerQueue, Menu } from '../bzl';
import { CustomerOperatorState, CustomerState, OrderState } from '../config/enums';
import { TransactionMessages } from '../config/messages';
import { OrderType } from '../config/types';

let mockCustomerOperator: CustomerOperator;
let mockMenu: Menu;
let mockCOS: CentralOrderSystem;
let mockCustomer: Customer;

const maxValidProductQuantity = 10;
const productPrice = 75;
const productPrepTime = 3000;

beforeEach(() => {
  mockMenu = {
    getProductQuantity: jest.fn(() => maxValidProductQuantity),
    getProductPrice: jest.fn(() => productPrice),
    getPrepTime: jest.fn(() => productPrepTime),
    getProducts: jest.fn(() => ['mockProduct1', 'mockProduct2', 'mockProduct3']),
    isEnoughProductQuantity: jest.fn(() => true),
    decreaseProductQuantity: jest.fn(() => { }),
    increaseProductQuantity: jest.fn(() => { }),
    displayMenu: jest.fn(),
    getProductIngredients: jest.fn(() => [{ name: 'ingredient1', quantity: 1 }]),
  } as unknown as Menu;

  mockCustomer = {
    order: jest.fn((products: string[]) => ({
      productName: products[0],
      quantity: 1,
      done: true,
    })),
    pay: jest.fn(() => new Promise<void>((res) => setTimeout(res, 0))),
    askForMenu: jest.fn(),
    askForBill: jest.fn(),
    getName: jest.fn(),
    getState: jest.fn(() => CustomerState.busy),
    accept: jest.fn(),
    leave: jest.fn(),
  } as unknown as Customer;

  mockCOS = {
    createOrder: jest.fn((product: { productName: string; quantity: number; price: number }, customerId: string) => ({
      id: 'mockOrderId',
      customerId,
      state: OrderState.readyToPay,
      entries: [
        {
          product: new Map().set('mockProduct1', {
            quantity: product.quantity,
            price: product.price,
          }),
        },
      ],
    })),
    setOrderState: jest.fn(() => ({
      id: 'mockOrderId',
      customerId: 'mockCustomerId',
      state: OrderState.abandoned,
      entries: [
        {
          product: new Map().set('mockProduct1', {
            quantity: 1,
            price: 75,
          }),
        },
      ],
    })),
    placePayment: jest.fn(
      () =>
        new Promise<{ id: string; amount: number }>((res) =>
          setTimeout(() => res({ id: 'mockTransactionId', amount: 100 }), 0)
        )
    ),
    getOrder: jest.fn(() => ({
      id: 'mockOrderId',
      customerId: 'mockCustomerId',
      state: OrderState.readyToPay,
      entries: [
        {
          product: new Map().set('mockProduct1', {
            quantity: 1,
            price: 75,
          }),
        },
      ],
    })),
    rollback: jest.fn(),
    returnPayment: jest.fn(),
  } as unknown as CentralOrderSystem;

  mockCustomerOperator = new CustomerOperator(mockMenu);
});

describe('add product in the Central Order System', () => {
  it('creates a new order when the id of the order is not specified,', () => {
    mockCustomerOperator['customerId'] = 'mockCustomerId';
    mockCustomerOperator['addOrderEntry']('mockProduct', 1, mockCOS);
    expect(mockCOS['createOrder']).toHaveBeenCalledTimes(1);
    expect(mockCOS['createOrder']).toHaveBeenCalledWith(
      {
        productName: 'mockProduct',
        productQuantity: 1,
        productPrice: 75,
      },
      'mockCustomerId',
      undefined
    );
  });
  it('adds a new product to the order when the id is specified', () => {
    mockCustomerOperator['customerId'] = 'mockCustomerId';

    mockCustomerOperator['addOrderEntry']('mockProduct', 1, mockCOS, {
      orderID: 'mockOrderId',
    } as unknown as OrderType);
    expect(mockCOS['createOrder']).toHaveBeenCalledTimes(1);
    expect(mockCOS['createOrder']).toHaveBeenCalledWith(
      {
        productName: 'mockProduct',
        productQuantity: 1,
        productPrice: 75,
      },
      'mockCustomerId',
      'mockOrderId'
    );
  });
});

describe('prepare the ordered product', () => {
  it("prepares the product named 'ProductA' that has a preparation time of 3 seconds", () => {
    mockCustomerOperator['order'] = {
      state: OrderState.paid,
      entries: new Map().set('mockProductA', 1),
    } as unknown as OrderType;
    return mockCustomerOperator['makeProduct']('mockProductA', 1).then((product) => {
      expect(product).toMatchObject({ name: 'mockProductA' });
    });
  });
});

describe('take the entire order of the Customer', () => {
  it('successfully takes an order that contains one product', () => {
    mockCustomerOperator['customerId'] = 'mockCustomerId';
    mockCustomerOperator['state'] = CustomerOperatorState.busy;

    expect(mockCustomerOperator['getOrderFromCustomer'](mockCustomer, mockCOS)).toEqual({
      id: 'mockOrderId',
      customerId: 'mockCustomerId',
      state: OrderState.abandoned,
      entries: [
        {
          product: new Map().set('mockProduct1', {
            quantity: 1,
            price: 75,
          }),
        },
      ],
    });
  });
  it("throws an Error if Customer Operator is not in the 'busy' state", () => {
    expect(() => {
      mockCustomerOperator['getOrderFromCustomer'](mockCustomer, mockCOS);
    }).toThrow('Attempted to take the order of the Customer while Customer Operator was not in the right state!');
  });
});

describe('initiate the payment process', () => {
  it('asks Customer to pay for his order', () => {
    mockCustomerOperator['order'] = {
      state: OrderState.readyToPay,
    } as unknown as OrderType;
    return mockCustomerOperator['initiatePayment'](
      mockCOS,
      mockCustomer,
      mockCustomerOperator['order']
    ).then(() => {
      expect(mockCustomer['pay']).toHaveBeenCalledTimes(1);
    });
  });
  it('resolves if was created', async () => {
    mockCustomerOperator['order'] = {
      state: OrderState.readyToPay,
    } as unknown as OrderType;

    await expect(
      mockCustomerOperator['initiatePayment'](
        mockCOS,
        mockCustomer,
        mockCustomerOperator['order']
      )
    ).resolves.not.toThrow();
  });
  it('throws an Error when attempting to initiate payment before the order has been taken', () => {
    expect(() => {
      mockCustomerOperator['initiatePayment'](
        mockCOS,
        mockCustomer,
        {
          state: OrderState.new,
        } as unknown as OrderType
      );
    }).toThrow('Attempted to initate payment when order was in a invalid state!');
  });
});

describe('handle accepted payment', () => {
  it('hands the finished products', () => {
    const entry = { product: new Map() };
    entry.product.set('mockProduct1', 1);

    mockCOS = {
      createOrder: jest.fn((product: { productName: string; quantity: number; price: number }, customerId: string) => ({
        id: 'mockOrderId',
        customerId,
        state: OrderState.new,
        entries: [
          {
            product: new Map().set('mockProduct1', {
              quantity: product.quantity,
              price: product.price,
            }),
          },
        ],
      })),
      setOrderState: jest.fn(() => ({
        id: 'mockOrderId',
        customerId: 'mockCustomerId',
        state: OrderState.paid,
        entries: [
          {
            product: new Map().set('mockProduct1', 1),
          },
        ],
      })),
      placePayment: jest.fn(
        () =>
          new Promise<{ id: string; amount: number }>((res) =>
            setTimeout(() => res({ id: 'mockTransactionId', amount: 100 }), 0)
          )
      ),
    } as unknown as CentralOrderSystem;

    mockCustomerOperator['order'] = {
      state: OrderState.paid,
      entries: [entry],
    } as unknown as OrderType;
    return mockCustomerOperator['handleAcceptedPayment'](
      mockCOS,
      { increaseHappyCustomers: jest.fn(), decreaseProgressCustomers: jest.fn() } as unknown as CustomerQueue,
      mockCustomer
    ).then(() => {
      expect(mockCustomer['accept']).toHaveBeenCalledTimes(1);
      expect(mockCustomer['accept']).toHaveBeenCalledWith(
        expect.objectContaining([
          {
            name: 'mockProduct1',
            price: 75,
            quantity: 1,
            recipe: {
              ingredients: [{ name: 'ingredient1', quantity: 1 }],
              prepTime: 3000,
            },
          },
        ])
      );
    });
  });
  it('throws an Error when attempting to handle the accepted payment if the order has not been paid', () => {
    mockCustomerOperator['order'] = {
      state: OrderState.readyToPay,
    } as unknown as OrderType;
    expect(() => {
      mockCustomerOperator['handleAcceptedPayment'](mockCOS, {} as unknown as CustomerQueue, mockCustomer);
    }).toThrow('Attempted to handle positive flow while order was not in the right state!');
  });
});

describe('handle negative flow', () => {
  it('initiates the rollback of the order for every negative flow', () => {
    const entry = { product: new Map() };
    entry.product.set('mockProduct1', 1);
    mockCustomerOperator['order'] = {
      state: OrderState.paid,
      entries: [entry],
    } as unknown as OrderType;

    return mockCustomerOperator['handleNegativeFlow'](
      mockCustomer,
      mockCOS,
      { decreaseProgressCustomers: jest.fn(), increaseSadCustomers: jest.fn() } as unknown as CustomerQueue,
      new Error(TransactionMessages.expired)
    ).then(() => {
      expect(mockCOS['rollback']).toHaveBeenCalledTimes(1);
    });
  });
  it('initiates Customer leave for every negative flow', () => {
    const entry = { product: new Map() };
    entry.product.set('mockProduct1', 1);
    mockCustomerOperator['order'] = {
      state: OrderState.paid,
      entries: [entry],
    } as unknown as OrderType;

    return mockCustomerOperator['handleNegativeFlow'](
      mockCustomer,
      mockCOS,
      { decreaseProgressCustomers: jest.fn(), increaseSadCustomers: jest.fn() } as unknown as CustomerQueue,
      new Error(TransactionMessages.expired)
    ).then(() => {
      expect(mockCustomer['leave']).toHaveBeenCalledTimes(1);
    });
  });
  it('initiates the products stock rollback for every negative flow', () => {
    const entry = { product: new Map() };
    entry.product.set('mockProduct1', 1);
    mockCustomerOperator['order'] = {
      state: OrderState.paid,
      entries: [entry],
    } as unknown as OrderType;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    jest.spyOn(mockCustomerOperator as unknown as any, 'restoreProductsQuantity');

    return mockCustomerOperator['handleNegativeFlow'](
      mockCustomer,
      mockCOS,
      { decreaseProgressCustomers: jest.fn(), increaseSadCustomers: jest.fn() } as unknown as CustomerQueue,
      new Error(TransactionMessages.expired)
    ).then(() => {
      expect(mockCustomerOperator['restoreProductsQuantity']).toHaveBeenCalledTimes(1);
    });
  });
});

describe('start interaction with the Customer', () => {
  it("throws an Error if Customer Operator is not in the 'idle' state", () => {
    mockCustomerOperator['state'] = CustomerOperatorState.busy;
    expect(() => {
      mockCustomerOperator['startCustomerInteraction'](
        {} as unknown as CustomerQueue,
        mockCOS,
      );
    }).toThrow('Attempted to talk to a Customer while Customer Operator was not in the right state!');
  });
  it('throws an Error if Customer Operator already has an order', () => {
    mockCustomerOperator['order'] = {} as unknown as OrderType;
    mockCustomerOperator['customerId'] = 'mockCustomerId';
    mockCustomerOperator['state'] = CustomerOperatorState.idle;
    expect(() => {
      mockCustomerOperator['startCustomerInteraction'](
        {
          dequeue: jest.fn(() => ({
            setStateToBusy: jest.fn(),
            getId: jest.fn(),
            askForMenu: jest.fn(),
            order: jest.fn(() => ({ productName: 'mockProduct', quantity: 1, done: true })),
          })),
        } as unknown as CustomerQueue,
        mockCOS,
      );
    }).toThrow('Attempted to take the order of the Customer a second time!');
  });
});
