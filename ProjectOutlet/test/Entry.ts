/* eslint-disable @typescript-eslint/no-explicit-any */
import { Entry } from '../bzl/Entry';
import { EntryMessages } from '../config/messages';

const QUANTITY = 3;
const QUATITY_PASS = 10;
const QUATITY_FAIL = -10;

let entry: Entry;
let newProduct: Map<string, number>;

beforeEach(() => {
  entry = new Entry(
    new Map([
      ['Product 1', 2],
      ['Product 2', 2],
    ])
  );
  newProduct = new Map<string, number>([['Product 3', 1]]);
});

describe('should add the specified products to the entry', () => {
  it('should add the product to the entry', () => {
    entry.addProducts(newProduct);
    expect(entry.product.size).toBe(QUANTITY);
  });

  it('should call validator method with product name and quantity', () => {
    const mockValidateProduct = jest.spyOn(entry as any, 'validateProduct');
    entry.addProducts(newProduct);
    expect(mockValidateProduct).toHaveBeenCalledWith('Product 3', 1);
  });

  it('should throw error if product is not validated', () => {
    const product = new Map<string, number>([['Product 1', 0]]);
    expect(() => entry.addProducts(product)).toThrow(
      EntryMessages.invalidProduct
    );
  });
});

describe('should increase the quantity of the specified product', () => {
  it('should increase the quantity of the specified product', () => {
    entry.increaseQuantity('Product 1', 2);
    expect(entry.product.get('Product 1')).toBe(4);
  });

  it('should call validator method with product name and quantity', () => {
    const mockValidateProduct = jest.spyOn(entry as any, 'validateProduct');
    entry.increaseQuantity('Product 1', 2);
    expect(mockValidateProduct).toHaveBeenCalledWith('Product 1', 2);
  });

  it('should throw error if product quantity is not validated', () => {
    expect(() => entry.increaseQuantity('Product1', 0)).toThrow(
      EntryMessages.invalidQuantity
    );
  });

  it('should throw error if product name is not validated', () => {
    expect(() => entry.increaseQuantity(' ', QUATITY_PASS)).toThrow(
      EntryMessages.invalidName
    );
  });
});

describe('should validate the product to be added or increased', () => {
  it('should throw error if quantity is invalid', () => {
    const error = entry['validateProduct']('Product 1', QUATITY_FAIL).reason;
    expect(error).toBe(EntryMessages.invalidQuantity);
    expect(entry['validateProduct']).toThrow();
  });

  it('should throw error if product name is invalid', () => {
    const error = entry['validateProduct'](' ', QUATITY_PASS).reason;
    expect(error).toBe(EntryMessages.invalidName);
    expect(entry['validateProduct']).toThrow();
  });
});
