import { Product, Recipe } from '../bzl';

let mockProductName: string;
let mockProductPrice: number;
let mockProductQuantity: number;
let mockRecipe: Recipe;
let mockProduct: Product;

const validProductQuantity = 10;
const validProductPrice = 50;
const negativeProductPrice = -1; // invalid value
const zeroProductQuantity = 0; // invalid value
const decimalNumber = 2.3; // just a decimal number, used for testing

beforeEach(() => {
  mockProductName = 'ProductA';
  mockProductPrice = validProductPrice;
  mockProductQuantity = validProductQuantity;

  mockRecipe = {} as unknown as Recipe;

  mockProduct = new Product(
    mockProductName,
    mockProductPrice,
    mockProductQuantity,
    mockRecipe
  );
});

describe('create product', () => {
  it("creates a product with name = 'ProductA', price = 50, quantity = 10", () => {
    const testProduct = new Product(
      mockProductName,
      mockProductPrice,
      mockProductQuantity,
      mockRecipe
    );

    expect(testProduct['name']).toEqual('ProductA');
    expect(testProduct['price']).toEqual(validProductPrice);
    expect(testProduct['quantity']).toEqual(validProductQuantity);
    expect(testProduct['recipe']).toEqual({});
  });
  it('throws an Error when attempting to create a product with name as an empty string', () => {
    mockProductName = '';

    expect(() => {
      new Product(
        mockProductName,
        mockProductPrice,
        mockProductQuantity,
        mockRecipe
      );
    }).toThrow('Attempted to create a Product with no name!');
  });
  it('throws an Error when attempting to create a product with a negative price', () => {
    mockProductPrice = negativeProductPrice;

    expect(() => {
      new Product(
        mockProductName,
        mockProductPrice,
        mockProductQuantity,
        mockRecipe
      );
    }).toThrow('Attempted to create a Product with a negative price!');
  });
  it('throws an Error when attempting to create a product with quantity less than 1', () => {
    mockProductQuantity = zeroProductQuantity;

    expect(() => {
      new Product(
        mockProductName,
        mockProductPrice,
        mockProductQuantity,
        mockRecipe
      );
    }).toThrow('Attempted to create a Product with quantity less than 1!');
  });
  it('throws an Error when attempting to create a product with quantity as a decimal number', () => {
    mockProductQuantity = decimalNumber;

    expect(() => {
      new Product(
        mockProductName,
        mockProductPrice,
        mockProductQuantity,
        mockRecipe
      );
    }).toThrow(
      'Attempted to create a Product with quantity as a decimal number!'
    );
  });
});

describe('decrease product quantity', () => {
  it('decreases quantity of product by 2, from quantity 10 to quantity 8', () => {
    mockProduct.decreaseQuantity(2);

    expect(mockProduct['quantity']).toEqual(8);
  });
  it('throws an Error when attempting to decrease product quantity with a value less than 1', () => {
    expect(() => {
      mockProduct.decreaseQuantity(0);
    }).toThrow(
      'Attempted to decrease Product quantity using a value less than 1!'
    );
  });
  it('throws an Error when attempting to decrease product quantity with a decimal number', () => {
    expect(() => {
      mockProduct.decreaseQuantity(decimalNumber);
    }).toThrow(
      'Attempted to decrease Product quantity using a decimal number!'
    );
  });
  it("throws an Error when attempting to decrease product passed it's limit, decrease by 20 when quantity is 10", () => {
    const valueToDecrease = 20;

    expect(() => {
      mockProduct.decreaseQuantity(valueToDecrease);
    }).toThrow("Attempted to decrease Product quantity passed it's limit!");
  });
});

describe('increase product quantity', () => {
  it('increase quantity of product by 2, from quantity 8 to quantity 10', () => {
    const quantityAfterIncrease = 10;

    mockProduct['quantity'] = 8;
    mockProduct.increaseQuantity(2);

    expect(mockProduct['quantity']).toEqual(quantityAfterIncrease);
  });
  it('throws an Error when attempting to increase product quantity with a value less than 1', () => {
    expect(() => {
      mockProduct.increaseQuantity(0);
    }).toThrow(
      'Attempted to increase Product quantity using a value less than 1!'
    );
  });
  it('throws an Error when attempting to increase product quantity with a decimal number', () => {
    expect(() => {
      mockProduct.increaseQuantity(decimalNumber);
    }).toThrow(
      'Attempted to increase Product quantity using a decimal number!'
    );
  });
});
