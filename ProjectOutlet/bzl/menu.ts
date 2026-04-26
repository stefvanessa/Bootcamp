// CLASSES
import { Product, Util } from '.';
// CONTRACTS
import { MenuBuilderConstraints } from '../config/interfaces';
// TYPES
import { IngredientType, ValidationType } from '../config/types';
// ENUMS
import { ValidationStatus } from '../config/enums';
// ERRORS
import { MenuMsg } from '../config/messages';
// THIRD PARTY
import { printTable } from 'console-table-printer';

export class Menu {
  private products: Product[] = [];

  /**
   * Creates a menu with products.
   * @param products The products of the menu.
   * @throws If the list of products is empty.
   * @throws If the products on the list don't have unique names.
   */
  constructor(products: Product[]) {
    const validation = this.validateConstructor(products);

    if (validation.status === ValidationStatus.succes) {
      this.products = products;
    } else {
      throw new Error(validation.message);
    }
  }

  /**
   * Prints table view of the menu.
   *
   * Change what information appears on the menu based on the menuConfig.
   * @param menuConfig An array that describes the information on the menu. See example.
   *
   * e.g.
   *
   * displayMenu([{ headerName: 'name', valueGetter: 'getName' }])
   * // => This will print a menu where each product is characterised by it's name.
   *
   * displayMenu([
   *  { headerName: 'name', valueGetter: 'getName' },
   *  { headerName: 'price', valueGetter: 'getPrice' },
   * ]);
   * // => This will print a menu where each product is characterised by it's name and price.
   */
  displayMenu(menuConfig: MenuBuilderConstraints[]): void {
    const menuRows = this.buildMenuRows(menuConfig);

    // This prints a table view of the menu on the CLI.
    console.log();
    printTable(menuRows);
    console.log();
  }

  /**
   * @param name Name of the product from the menu.
   * @returns Price of the product.
   * @throws If there is no product with the given 'name'.
   */
  getProductPrice(name: string): number {
    const menuProduct = this.getProductByName(name);
    return menuProduct.getPrice();
  }

  /**
   * @param name Name of the product from the menu.
   * @returns Time (in miliseconds) it takes for the product to be made.
   * @throws If there is no product with the given 'name'
   */
  getPrepTime(name: string): number {
    const menuProduct = this.getProductByName(name);
    return menuProduct.getPrepTime();
  }

  /**
   * @param name Name of the product from the menu.
   * @returns The number of products that can be made.
   * @throws If there is no product with the given 'name'
   */
  getProductQuantity(name: string): number {
    const menuProduct = this.getProductByName(name);
    return menuProduct.getQuantity();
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
   * @param name Name of the product from the menu.
   * @returns An array with the ingredients needed to prepare the product.
   */
  getProductIngredients(name: string): IngredientType[] {
    const menuProduct = this.getProductByName(name);
    return menuProduct.getIngredientList();
  }

  /**
   * Method to check if there is enough quantity for a certain product.
   * This means that the 'demandedQuantity' is less or equal to the quantity of the product.
   * @param name The name of the ordered product.
   * @param demandedQuantity How many products have been ordered.
   */
  isEnoughProductQuantity(name: string, demandedQuantity: number): boolean {
    const productQuantity = this.getProductQuantity(name);

    if (productQuantity < demandedQuantity) {
      return false;
    }
    return true;
  }

  /**
   * Searches for a product based on it's name and substracts the desired ammount from it's quantity.
   * @param productName Name of the product from the menu.
   * @param amount The Number of products that have been ordered and should be substracted from product quantity.
   * @throws If there is no product with the given 'productName'.
   * @throws If numberOfProducts is a negative number.
   * @throws If numberOfProducts is a decimal number.
   * @throws If numberOfProducts is greater than total quantity of the chosen product.
   */
  decreaseProductQuantity(productName: string, amount: number): void {
    const menuProduct = this.getProductByName(productName);
    menuProduct.decreaseQuantity(amount);
  }

  /**
   * Searches for a product based on it's name and adds the desired ammount to it's quantity.
   * @param productName Name of the product from the menu.
   * @param amount The number of products that should be added back to the product quantity.
   * @throws If there is no product with the given 'productName'.
   * @throws If numberOfProducts is a negative number.
   * @throws If numberOfProducts is a decimal number.
   */
  increaseProductQuantity(productName: string, amount: number): void {
    const menuProduct = this.getProductByName(productName);
    menuProduct.increaseQuantity(amount);
  }

  /**
   * @returns The name of all the products.
   */
  getProducts(): string[] {
    return this.products.map((product) => product.getName());
  }

  /**
   * Considering the menu as a table, this will create all the rows of the menu, each row describing a product.
   * The rows are created for each product in the 'products' member array.
   * The information that is shown for each product, the columns, can be controlled by the 'tableConfig' param.
   * @param tableConfig An array that describes the information on the menu.
   * @returns The rows of the menu.
   */
  private buildMenuRows(tableConfig: MenuBuilderConstraints[]): Record<string, unknown>[] {
    const rows = this.products.map((product) =>
      tableConfig.reduce(
        (acc: Record<string, unknown>, column) => ({
          ...acc,
          [column.headerName]: product[column.valueGetter](),
        }),
        {} as Record<string, unknown>
      )
    );

    return rows;
  }

  /**
   * Searches for a product based on its name.
   * @param productName The name of the product you want to get the instance of.
   * @returns The product instance.
   * @throws If there is no product with the given 'productName'.
   */
  private getProductByName(productName: string): Product {
    const menuProduct = this.products.find((product) => product.getName() === productName);

    if (!menuProduct) {
      throw new Error(MenuMsg.productNotFound);
    }

    return menuProduct;
  }

  /**
   * Checks that the argument of the constructor is valid.
   * This means that:
   * - 'products':
   *    - Must not be empty. A menu must have at least 1 product;
   *    - Must have unique products, the same product can only be included once.
   * @param products Products that will be displayed on the menu.
   */
  private validateConstructor(products: Product[]): ValidationType {
    // check for empty array
    if (products.length === 0) {
      return {
        message: MenuMsg.creationNoProducts,
        status: ValidationStatus.fail,
      };
    }

    // check for duplicate names
    if (Util.checkDuplicate(products, 'getName')) {
      return {
        message: MenuMsg.creationDuplicateNamesForProducts,
        status: ValidationStatus.fail,
      };
    }

    return {
      message: MenuMsg.createSuccess,
      status: ValidationStatus.succes,
    };
  }
}
