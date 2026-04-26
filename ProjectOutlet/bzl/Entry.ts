import { v4 as uuidv4 } from 'uuid';
import { MIN_QUANTITY, EntryValidationResults } from '../config/config';
import { ValidationResultInterface } from '../config/interfaces';
import { EntryMessages } from '../config/messages';
import chalk from 'chalk';
/**
 * Represents an individual entry in an order
 */
export class Entry {
  product: Map<string, number>;
  private entryID: string = uuidv4();

  constructor(product: Map<string, number>) {
    this.entryID = uuidv4();
    this.product = product;
  }

  /**
   * Method used to add a new product to the entry (or increase it's quantity if it exists)
   * @param product A map containing product and quantity to be added
   */
  addProducts(product: Map<string, number>): void {
    const productName = product.keys().next().value; // retrieving the name of the product
    const quantity = product.values().next().value;  // retrieving the quantity of the product
    if (productName && quantity) {
      const validationResult = this.validateProduct(productName, quantity);

      if (validationResult === EntryValidationResults.valid) {
        this.product.set(productName, quantity); // adds the new product in entry
      } else {
        throw new Error(validationResult.reason);
      }
    } else throw new Error(EntryMessages.invalidProduct);
  }

  /**
   * Method used to increase the quantity of a product in the entry
   * @param product The name of the product to update
   * @param quantity The quantity to increase it by.
   */
  increaseQuantity(product: string, quantity: number): void {
    const validationResult = this.validateProduct(product, quantity);
    if (validationResult === EntryValidationResults.valid) {
      const currentQuantity = this.product.get(product); // current quantity of a product
      if (currentQuantity) {
        this.product.set(product, currentQuantity + quantity); // increases the quantity with the new one 
      } else throw new Error(EntryMessages.invalidQuantity);
    } else {
      throw new Error(validationResult.reason);
    }
  }

  /**
   * Method used to retrieve the ID of an entry
   * @returns The ID of the entry
   */
  getID(): string {
    return this.entryID;
  }

  /**
   * Method that checks if product and quantity are valid
   * @param product The product to be added
   * @param quantity The quantity of the product
   *
   * @returns Object containing validation result (bool) and reason of invalid (if any)
   */
  private validateProduct(
    product: string,
    quantity: number
  ): ValidationResultInterface {
    // checks if the quantity is smaller than 1
    if (quantity < MIN_QUANTITY) {
      return EntryValidationResults.invalidQuantity;
      // checks if the product name is not empty string
    } else if (product.trim() === '') {
      return EntryValidationResults.invalidName;
    } else return EntryValidationResults.valid;
  }

  /**
   * Method used to print an entry
   */
  printEntry(): void {
    console.log(`Product: ${chalk.cyan(this.product.keys().next().value)}`);
    console.log(`Quantity: ${chalk.cyan(this.product.values().next().value)}`);
  }
}
