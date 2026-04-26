import { Customer, CustomerQueue } from '../bzl';
import { CustomerState } from '../config/enums';

let mockCustomer1: Customer;
let mockCustomer2: Customer;
let mockCustomer3: Customer;
let mockCustomerQueue: CustomerQueue;

const mockCustomerQueueMaxSize = 50;

beforeEach(() => {
  mockCustomer1 = {
    name: 'Customer1',
    getState: jest.fn(() => CustomerState.idle),
    getId: jest.fn(() => 'Id1'),
    getName: jest.fn(() => 'Customer1'),
  } as unknown as Customer;

  mockCustomer2 = {
    name: 'Customer2',
    getState: jest.fn(() => CustomerState.expired),
    getId: jest.fn(() => 'Id2'),
    getName: jest.fn(() => 'Customer2'),
  } as unknown as Customer;

  mockCustomer3 = {
    name: 'Customer3',
    getState: jest.fn(() => CustomerState.expired),
    getId: jest.fn(() => 'Id3'),
    getName: jest.fn(() => 'Customer3'),
  } as unknown as Customer;

  mockCustomerQueue = new CustomerQueue();
});

describe('add a Customer to the queue', () => {
  it('adds a Customer to the tail of the queue', () => {
    mockCustomerQueue.enqueue(mockCustomer1);

    expect(mockCustomerQueue['count']).toEqual(1);
    expect(mockCustomerQueue['customers'][0]).toMatchObject({
      name: 'Customer1',
    });
  });
  it('does not add a Customer to a full queue', () => {
    mockCustomerQueue['count'] = mockCustomerQueueMaxSize;
    mockCustomerQueue['maxSize'] = mockCustomerQueueMaxSize;
    mockCustomerQueue.enqueue(mockCustomer1);
    expect(mockCustomerQueue['count']).toEqual(mockCustomerQueueMaxSize);
  });
  it("throws an Error when attempting to add a Customer that's already in the queue", () => {
    mockCustomerQueue['maxSize'] = mockCustomerQueueMaxSize;
    mockCustomerQueue.enqueue(mockCustomer1);

    expect(() => {
      mockCustomerQueue.enqueue(mockCustomer1);
    }).toThrow("Attempted to add a Customer that's already in the queue!");
  });
});

describe('get the Customer at the head of the queue', () => {
  it('returns the Customer and removes him from the queue', () => {
    mockCustomerQueue['customers'].push(mockCustomer1);
    mockCustomerQueue['count'] = 1; // set count to 1 because queue has 1 Customer

    expect(mockCustomerQueue.dequeue()).toMatchObject({ name: 'Customer1' });
    expect(mockCustomerQueue['count']).toEqual(0); // count should be 0 after dequing the only Customer
  });
  it('throws and Error when attempting to dequeue from an empty queue', () => {
    expect(() => {
      mockCustomerQueue.dequeue();
    }).toThrow('Attempted to dequeue from an empty queue!');
  });
});

describe('check if customer queue is empty', () => {
  it('returns true if queue is empty', () => {
    mockCustomerQueue['count'] = 0;
    expect(mockCustomerQueue.isEmpty()).toEqual(true);
  });
  it('returns false if queue is not empty', () => {
    mockCustomerQueue['count'] = 1;
    expect(mockCustomerQueue.isEmpty()).toEqual(false);
  });
});

describe('remove customers with expired TTL', () => {
  it('removes the customers with an expired TTL, queue has 3 customers, 2 have an expired TTL, it removes 2 customers.', () => {
    mockCustomerQueue['customers'].push(mockCustomer1);
    mockCustomerQueue['customers'].push(mockCustomer2);
    mockCustomerQueue['customers'].push(mockCustomer3);
    mockCustomerQueue['count'] = 3;

    mockCustomerQueue.revalidateQueue();

    expect(mockCustomerQueue['count']).toEqual(1);
    expect(mockCustomerQueue['customers'][0]).toMatchObject({
      name: 'Customer1',
    });
  });
});

describe('return statistics about customer queue', () => {
  it('returns statistics that contain the number of total customers', () => {
    mockCustomerQueue['customers'].push(mockCustomer1);
    mockCustomerQueue['count'] = 1;
    mockCustomerQueue['totalCustomers'] = 1;
    expect(mockCustomerQueue['monitorStatistics']()).toMatchObject({
      totalCustomers: 1,
    });
  });
  it('returns statistics that contain the number of customers in progrss', () => {});
  it('returns statistics that contain the number of happy customers', () => {});
  it('returns statistics that contain the number of expired customer', () => {});
});
