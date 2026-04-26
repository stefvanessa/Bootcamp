// CLASSES
import { Recipe } from '.';
// TYPES
import { IngredientType, ValidationType } from '../config/types';
// ENUMS
import { ValidationStatus } from '../config/enums';
// ERRORS
import { ProductMsg } from '../config/messages';

export class Product {
  private name: string;
  private price: number;
  private quantity: number;
  private recipe: Recipe;

  /**
   * @param name The name of the product, used for identification.
   * @param price The price of the product.
   * @param recipe Recipe used to preapare the product.
   * @param quantity The quantity of the product, specifies the number of units of this type that can be prepared.
   */
  constructor(name: string, price: number, quantity: number, recipe: Recipe) {
    const validation = this.validateConstructor(name, price, quantity);

    if (validation.status === ValidationStatus.succes) {
      // Removes whitespaces before the first non-whitespace character and after the last non-whitespace character.
      this.name = name.trim();
      this.price = price;
      this.quantity = quantity;
      this.recipe = recipe;
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * This will substract the 'numberOfProducts' from the quantity of the product.
   * Intented to be used after an order of the product has been placed.
   * @param numberOfProducts The number of products to substract from the product quantity.
   */
  decreaseQuantity(numberOfProducts: number): void {
    const validation = this.validateDecreaseQuantityMethod(numberOfProducts);

    if (validation.status === ValidationStatus.succes) {
      this.quantity -= numberOfProducts;
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * This will add the 'numberOfProducts' to the quantity of the product.
   * Intented to be used to rollback the product quantity if the ordered products have not beed prepared successfully.
   * @param numberOfProducts The number of products to add back to the product quantity.
   */
  increaseQuantity(numberOfProducts: number): void {
    const validation = this.validateIncreaseQuantityMethod(numberOfProducts);

    if (validation.status === ValidationStatus.succes) {
      this.quantity += numberOfProducts;
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * Provides the time it takes for the produt to be made, based on the recipe of the product.
   * @returns Time (in miliseconds) it takes for the product to be made.
   */
  getPrepTime(): number {
    return this.recipe.getPrepTime();
  }

  /**
   * @returns List with the name of the ingredients used in the product.
   */
  getNameOfIngredients(): string[] {
    return this.recipe.getNameOfIngredients();
  }

  /**
   * This method does not return the internal list of ingredients, it returns a snapshot of the ingredients list.
   *
   * The intention is to:
   *  - protect the internal 'ingredients' property from being altered from outside the class.
   *  - prevent unwanted side effects when internal 'ingredients' property gets mutated.
   *
   * @returns An array with the ingredients needed for the recipe.
   * @remarks
   * Customer receives a Product instance that contains a Recipe instance created using this method for the ingredients.
   * If the original recipe gets changed, now having one more ingredient,
   * the change should not alter the ingredient list of the Product that the Customer received.
   */
  getIngredientList(): IngredientType[] {
    return this.recipe.getIngredientList();
  }

  /**
   * @returns The name of the product.
   */
  getName(): string {
    return this.name;
  }

  /**
   * @returns The price of the product.
   */
  getPrice(): number {
    return this.price;
  }

  /**
   * @returns The product quantity. This indicates how many products can be made.
   */
  getQuantity(): number {
    return this.quantity;
  }

  /**
   * Checks that the argument of the method decreaseQuantity is valid.
   * This means that 'numberOfProducts':
   * - Must be greater than 0;
   * - Must be an integer number;
   * - Must be less than the quantity of the product.
   * @param numberOfProducts The number of products that were ordered and should be substracted from the product quantity.
   */
  private validateDecreaseQuantityMethod(numberOfProducts: number): ValidationType {
    if (numberOfProducts < 1) {
      return {
        message: ProductMsg.belowOneDecreaseQuantity,
        status: ValidationStatus.fail,
      };
    }

    if (Math.trunc(numberOfProducts) !== numberOfProducts) {
      return {
        message: ProductMsg.decimalAmountDecreaseQuantity,
        status: ValidationStatus.fail,
      };
    }

    if (numberOfProducts > this.quantity) {
      return {
        message: ProductMsg.decreaseExceedingAmount,
        status: ValidationStatus.fail,
      };
    }

    return {
      message: ProductMsg.decreaseSuccess,
      status: ValidationStatus.succes,
    };
  }

  /**
   * Checks that the argument of the method increaseQuantity is valid.
   * This means that 'numberOfProducts':
   * - Must be greater than 0;
   * - Must be an integer number;
   * @param numberOfProducts The number of products that were rolledback and should be added to the product quantity.
   */
  private validateIncreaseQuantityMethod(numberOfProducts: number): ValidationType {
    if (numberOfProducts < 1) {
      return {
        message: ProductMsg.belowOneIncreaseQuantity,
        status: ValidationStatus.fail,
      };
    }
    if (Math.trunc(numberOfProducts) !== numberOfProducts) {
      return {
        message: ProductMsg.decimalAmountIncreaseQuantity,
        status: ValidationStatus.fail,
      };
    }
    return {
      message: ProductMsg.increaseSuccess,
      status: ValidationStatus.succes,
    };
  }

  /**
   * Checks that the arguments of the constructor are valid.
   * This means that:
   * - 'name':
   *    - Names that only contain whitespace are not allowed.
   * - 'price':
   *    - Must be a positive number.
   * - 'quantity':
   *    - Must be at least 1;
   *    - Must be an integer number, e.g. 2.5 is not a valid quantity for a product.
   * @param name The display name of the product, something like: "Tower Burger", "Vegi Burger", "Fries"...
   * @param price The price, in coins, of the product.
   * @param quantity It specifies the number of products of this type that can be made.
   */
  private validateConstructor(name: string, price: number, quantity: number): ValidationType {
    // Product must have a name, .trim() is used to ensures that names like: '   ' are not allowed.
    if (name.trim() === '') {
      return {
        message: ProductMsg.noProductName,
        status: ValidationStatus.fail,
      };
    }

    // Product must not have a negative price.
    if (price < 0) {
      return {
        message: ProductMsg.creationNegativePrice,
        status: ValidationStatus.fail,
      };
    }

    // Product must be created with a quantity of at least 1.
    if (quantity < 1) {
      return {
        message: ProductMsg.creationBelowOneQuantity,
        status: ValidationStatus.fail,
      };
    }

    // Product quantity can't be a decimal number, e.g. 2.5 Burgers.
    if (Math.trunc(quantity) !== quantity) {
      return {
        message: ProductMsg.creationDecimalQuantity,
        status: ValidationStatus.fail,
      };
    }
    return {
      message: ProductMsg.createSuccess,
      status: ValidationStatus.succes,
    };
  }
}
