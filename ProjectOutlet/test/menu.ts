import { Menu, Product } from '../bzl';

let mockProducts: Product[];
let mockProductA: Product;
let mockProductB: Product;

const maxValidProductQuantity = 10;

beforeEach(() => {
  mockProductA = {
    name: 'ProductA',
    getName: jest.fn(() => 'ProductA'),
    getQuantity: jest.fn(() => maxValidProductQuantity),
  } as unknown as Product;

  mockProductB = {
    name: 'ProductB',
    getName: jest.fn(() => 'ProductB'),
    getQuantity: jest.fn(() => maxValidProductQuantity),
  } as unknown as Product;

  mockProducts = [mockProductA, mockProductB];
});

describe('create menu', () => {
  it('creates a menu with products that have different names', () => {
    const testMenu = new Menu(mockProducts);

    expect(testMenu['products']).toHaveLength(2);
    expect(testMenu['products'][0]).toMatchObject({ name: 'ProductA' });
    expect(testMenu['products'][1]).toMatchObject({ name: 'ProductB' });
  });
  it('throws an Error when attempting to create a menu with products that have identical names', () => {
    // Now both products have the same name
    mockProductB = {
      getName: jest.fn(() => 'ProductA'),
    } as unknown as Product;
    mockProducts = [mockProductA, mockProductB];

    expect(() => {
      new Menu(mockProducts);
    }).toThrow('Attempted to create a Menu with duplicate names for Products!');
  });
  it('throws an Error when attempting to create a menu with no products', () => {
    mockProducts = [];

    expect(() => {
      new Menu(mockProducts);
    }).toThrow('Attempted to create a Menu with no Products!');
  });
});

describe('verify if there is enough quantity to prepare the ordered product', () => {
  it('returns true when the demanded quantity is less than the store quantity', () => {
    const mockMenu = new Menu(mockProducts);
    mockMenu['products'][0]['quantity'] = maxValidProductQuantity;

    expect(
      mockMenu['isEnoughProductQuantity'](
        'ProductA',
        maxValidProductQuantity - 1
      )
    ).toEqual(true);
  });
  it('returns true when demanded quantity is equal to the store quantity', () => {
    const mockMenu = new Menu(mockProducts);
    mockMenu['products'][0]['quantity'] = maxValidProductQuantity;

    expect(
      mockMenu['isEnoughProductQuantity']('ProductA', maxValidProductQuantity)
    ).toEqual(true);
  });
  it('returns false when demanded quantity is more than the store quantity', () => {
    const mockMenu = new Menu(mockProducts);
    mockMenu['products'][0]['quantity'] = maxValidProductQuantity;

    expect(
      mockMenu['isEnoughProductQuantity'](
        'ProductA',
        maxValidProductQuantity + 1
      )
    ).toEqual(false);
  });
});

describe("retrieve the product based on it's name", () => {
  it("searches for the product with name 'ProductA' and returns it", () => {
    const testMenu = new Menu(mockProducts);

    expect(testMenu['getProductByName']('ProductA')).toMatchObject({
      name: 'ProductA',
    });
  });
  it('throws an Error when there is no product with the specified name', () => {
    const testMenu = new Menu(mockProducts);

    expect(() => {
      testMenu['getProductByName']('productThatDoesNotExist');
    }).toThrow('No Product with this name!');
  });
});
