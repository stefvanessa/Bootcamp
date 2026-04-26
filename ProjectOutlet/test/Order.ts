import { Order } from '../bzl/Order';
import { Entry } from '../bzl/Entry';
import { OrderState } from '../config/enums';
import { OrderMessages } from '../config/messages';

const CUSTOM_ORDER_TTL = 3000;
let order: Order;
let entry: Entry;
let customerID: string;
let products: Map<string, number>;

beforeEach(() => {
  entry = new Entry(new Map([['Product 1', 4]]));
  customerID = 'customer1-ID';
  order = new Order(customerID, 100);
  products = new Map([['Salad', 2]]);
});

describe('should create a new order', () => {
  it('should create a new order with specified products', () => {
    const mockAddEntry = jest.spyOn(Order.prototype, 'addEntry');

    Order.prototype.createOrder(products, customerID, 100);

    expect(mockAddEntry).toHaveBeenCalled();
    expect(mockAddEntry).toHaveBeenCalledWith(products);
  });

  it('should set order state to new', () => {
    order.createOrder(products, 'Customer1', 100);
    expect(order['state']).toBe(OrderState.new);
  });

  it('should return an instance of order', () => {
    const newOrder = order.createOrder(products, customerID, 100);
    expect(newOrder).toBeInstanceOf(Order);
  });

  it('should set TTL to specified one if it exists', () => {
    const newOrder = order.createOrder(products, customerID, 100, CUSTOM_ORDER_TTL);

    expect(newOrder['TTL']).toBe(CUSTOM_ORDER_TTL);
  });
});

describe('should add new entries in the order', () => {
  it('should create a new entry in the order', () => {
    const newProduct = new Map([['Pizza', 2]]);
    const newEntry = new Entry(newProduct);
    order.addEntry(newProduct);

    expect(order.entries.length).toBe(1);
    expect(order.entries.pop()?.product).toBe(newEntry.product);
  });

  it('should modify the entry with the same products', () => {
    const newProduct = new Map([['Product 1', 2]]);
    order.addEntry(newProduct);
    expect(order.entries.length).toBe(1);
  });

  it("should set order state 'in progress'", () => {
    const newProduct = new Map([
      ['Burger', 2],
      ['Salad', 2],
    ]);
    order.addEntry(newProduct);
    expect(order['state']).toBe(OrderState.inProgress);
  });
});

describe('should remove an entry from order', () => {
  it('should remove the specified entry from order', () => {
    order.entries.push(entry);
    order.setState(OrderState.inProgress);
    order.removeEntry(entry.getID());
    expect(order.entries).not.toContain(entry.getID());
  });

  it('should throw error if order has no entries', () => {
    const newOrder = new Order(customerID);
    newOrder.setState(OrderState.expired);
    expect(() => newOrder.removeEntry('E1')).toThrow(OrderMessages.emptyOrder);
  });
});
