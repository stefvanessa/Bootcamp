import {
  CentralOrderSystem,
  CustomerOperator,
  CustomerOperatorPool,
  CustomerQueue,
} from '../bzl';
import { CustomerOperatorState } from '../config/enums';

let mockCustomerOperator1: CustomerOperator;
let mockCustomerOperatorPool: CustomerOperatorPool;

const mockCustomerOperatorPoolMaxSize = 50;

beforeEach(() => {
  mockCustomerOperator1 = {
    id: 'mockId',
    getState: jest.fn(() => CustomerOperatorState.idle),
    getId: jest.fn(() => 'mockId'),
    startCustomerInteraction: jest.fn(() => {}), // Customer Operator behaviour not needed
  } as unknown as CustomerOperator;

  mockCustomerOperatorPool = new CustomerOperatorPool();
});

describe('add a Customer Operator to the pool', () => {
  it('adds a Customer Operator to the pool', () => {
    mockCustomerOperatorPool.add(mockCustomerOperator1);

    expect(mockCustomerOperatorPool['count']).toEqual(1);
    expect(mockCustomerOperatorPool['customerOperators'][0]).toMatchObject({
      id: 'mockId',
    });
  });
  it('does not add a Customer Operator to a full pool', () => {
    // set Customer Operator count to the maximum pool size
    mockCustomerOperatorPool['count'] = mockCustomerOperatorPoolMaxSize;
    mockCustomerOperatorPool['maxCustomerOperators'] =
      mockCustomerOperatorPoolMaxSize;

    mockCustomerOperatorPool.add(mockCustomerOperator1);

    expect(mockCustomerOperatorPool['count']).toEqual(
      mockCustomerOperatorPoolMaxSize
    );
  });
  it("throws an Error when attempting to add a Customer Operator that's already in the pool", () => {
    // 'mockCustomerOperator' added once
    mockCustomerOperatorPool.add(mockCustomerOperator1);

    expect(() => {
      // 'mockCustomerOperator' added twice
      mockCustomerOperatorPool.add(mockCustomerOperator1);
    }).toThrow(
      "Attempted to add a Customer Operator that's already in the pool!"
    );
  });
});

describe('get the next free Customer Operator to serve a Customer', () => {
  it('gets a Customer Operator to serve a Customer', () => {
    mockCustomerOperatorPool.add(mockCustomerOperator1);
    mockCustomerOperatorPool['minCustomerOperators'] = 1;

    mockCustomerOperatorPool.getCustomerOperatorToServe(
      {} as unknown as CustomerQueue,
      {} as unknown as CentralOrderSystem,
    );

    expect(
      mockCustomerOperator1.startCustomerInteraction
    ).toHaveBeenCalledTimes(1);
  });
  it('throws an Error when attempting to get a Customer Operator to serve when no Customer Operators are in the pool', () => {
    expect(() => {
      mockCustomerOperatorPool.getCustomerOperatorToServe(
        {} as unknown as CustomerQueue,
        {} as unknown as CentralOrderSystem,
      );
    }).toThrow('Attempted to get a free Customer Operator from an empty pool!');

    expect(
      mockCustomerOperator1.startCustomerInteraction
    ).toHaveBeenCalledTimes(0);
  });
});

describe('removes a Customer Operator from the pool', () => {
  it("removes Customer Operator with id = 'mockId from the pool", () => {
    mockCustomerOperatorPool['customerOperators'].push(mockCustomerOperator1);
    mockCustomerOperatorPool['customerOperators'].push(mockCustomerOperator1);
    mockCustomerOperatorPool['count'] = 2;
    mockCustomerOperatorPool.remove(mockCustomerOperator1.getId(), '');
    expect(mockCustomerOperatorPool['customerOperators']).toEqual([]);
    expect(mockCustomerOperatorPool['count']).toEqual(0);
  });
  it('throws an Error when attempting to remove a Customer Operator from the pool when there are not enough Customer Operators', () => {
    mockCustomerOperatorPool['count'] = 1;
    mockCustomerOperatorPool['minCustomerOperators'] = 1;
    expect(() => {
      mockCustomerOperatorPool.remove('mockId', '');
    }).toThrow(
      'Customer Operato Pool is at the minimum number of Customer Operators, no Customer Operator can be removed!'
    );
  });
  it('throws an Error if no Customer Operator with the given id has been found', () => {
    mockCustomerOperatorPool['customerOperators'].push(mockCustomerOperator1);
    mockCustomerOperatorPool['customerOperators'].push(mockCustomerOperator1);
    mockCustomerOperatorPool['count'] = 2;
    expect(() => {
      mockCustomerOperatorPool.remove('wrongId', '');
    }).toThrow('No Customer Operator with this id!');
  });
});
