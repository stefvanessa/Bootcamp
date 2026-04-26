// CLASSES
import { Util } from '.';
// TYPES
import { IngredientType, ValidationType } from '../config/types';
// ENUMS
import { ValidationStatus } from '../config/enums';
// ERRORS
import { RecipeMsg } from '../config/messages';
// THIRD PARTY
import _ from 'lodash';

export class Recipe {
  private prepTime: number;
  private ingredients: IngredientType[];

  /**
   * @param ingredients Ingredients needed for the recipe.
   * @param prepTime Time, in miliseconds, needed to prepare the recipe.
   * @throws If the list of ingredients is empty.
   * @throws If the names of the ingredients are not unique.
   * @throws If 'prepTime' is 0 or negative.
   * @throws If 'prepTime' is a decimal number.
   */
  constructor(ingredients: IngredientType[], prepTime: number) {
    const validation = this.validateConstructor(ingredients, prepTime);

    if (validation.status === ValidationStatus.succes) {
      this.prepTime = prepTime;
      this.ingredients = ingredients;
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * @returns List with the name of the ingredients needed for the recipe.
   */
  getNameOfIngredients(): string[] {
    return this.ingredients.map((ingredient) => ingredient.name);
  }

  /**
   * This method does not return the internal list of ingredients, it returns a snapshot of the ingredients list.
   *
   * The intention is to:
   *  - protect the internal 'ingredients' property from being altered from outside the class.
   *  - prevent unwanted side effects when internal 'ingredients' property gets mutated.
   *
   * e.g.
   *
   * Customer receives a Product instance that contains a Recipe instance created using this method for the ingredients.
   * If the original recipe gets changed, now having one more ingredient,
   * the change should not alter the ingredient list of the Product that the Customer received.
   *
   * @returns An array with the ingredients needed for the recipe.
   */
  getIngredientList(): IngredientType[] {
    return _.cloneDeep(this.ingredients);
  }

  /**
   * @returns Time (in miliseconds) it takes for the recipe to be made.
   */
  getPrepTime(): number {
    return this.prepTime;
  }

  /**
   * Checks that the arguments of the constructor are valid.
   * This means that:
   * - 'ingredients':
   *    - Must not be empty. A recipe must have at least 1 ingredient.
   *    - Must have unique ingredients, the same ingredient can only be included once.
   * - 'prepTime':
   *    - Must be at least 1 milisecond.
   *    - Must be an integer number.
   * @param ingredients Ingredients needed for the recipe.
   * @param prepTime Time, in miliseconds, needed to prepare the recipe.
   */
  private validateConstructor(ingredients: IngredientType[], prepTime: number): ValidationType {
    // check for empty array
    if (ingredients.length === 0) {
      return {
        message: RecipeMsg.noIngredients,
        status: ValidationStatus.fail,
      };
    }
    // check for duplicate names
    if (Util.checkDuplicate(ingredients, 'name')) {
      return {
        message: RecipeMsg.duplicateNamesForIngredients,
        status: ValidationStatus.fail,
      };
    }
    // check for 0 or negative preparation time
    if (prepTime <= 0) {
      return {
        message: RecipeMsg.belowOneTime,
        status: ValidationStatus.fail,
      };
    }
    // check for decimal prep time
    if (Math.trunc(prepTime) !== prepTime) {
      return {
        message: RecipeMsg.decimalPrepTime,
        status: ValidationStatus.fail,
      };
    }
    return {
      message: RecipeMsg.createSuccess,
      status: ValidationStatus.succes,
    };
  }
}
