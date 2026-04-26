import { Recipe } from '../bzl';

import { IngredientType } from '../config/types';

let mockIngredientList: IngredientType[];
let mockPrepTime: number;

const decimalNumber = 2.3; // just a decimal number, used for testing

beforeEach(() => {
  mockIngredientList = [{ name: 'ingredientA', quantity: 10 }];
  mockPrepTime = 1;
});

describe('create recipe', () => {
  it('creates a recipe', () => {
    const testRecipe = new Recipe(mockIngredientList, mockPrepTime);

    expect(testRecipe['prepTime']).toEqual(1);
    expect(testRecipe['ingredients']).toEqual([
      { name: 'ingredientA', quantity: 10 },
    ]);
  });
  it('throws an Error when attempting to create a recipe with preparation time <= 0', () => {
    mockPrepTime = 0;

    expect(() => {
      new Recipe(mockIngredientList, mockPrepTime);
    }).toThrow(
      'Attempted to create a Recipe with a zero or negative prep time!'
    );
  });
  it('throws an Error when attempting to create a recipe with preparation time as a decimal number', () => {
    mockPrepTime = decimalNumber;

    expect(() => {
      new Recipe(mockIngredientList, mockPrepTime);
    }).toThrow(
      'Attempted to create a Recipe with prep time as a decimal number!'
    );
  });
  it('throws an Error when attempting to create a recipe with no ingredients', () => {
    mockIngredientList = [];

    expect(() => {
      new Recipe(mockIngredientList, mockPrepTime);
    }).toThrow('Attempted to create a Recipe with no ingredients!');
  });
  it('throws an Error when attempting to create a recipe with duplicate names for ingredients', () => {
    mockIngredientList = [
      { name: 'IngredientA', quantity: 10 },
      { name: 'IngredientA', quantity: 100 },
    ];

    expect(() => {
      new Recipe(mockIngredientList, mockPrepTime);
    }).toThrow(
      'Attempted to create a Recipe with duplicate names for ingredients!'
    );
  });
});
