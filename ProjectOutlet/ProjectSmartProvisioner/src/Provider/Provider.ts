import { randomUUID, UUID } from "node:crypto";
import { Order } from "../Order/OrderType";
import { ProviderNames } from "./ProviderEnums";
import { ProviderIngredient } from "../Ingredient/IngredientTypes";
import {
  ProviderMessages,
  ErrorMessages
} from "../config/messagesConfig";
import { IngredientName } from "../Ingredient/IngredientEnums";
import { OrderStatus } from "../Order/Enums/OrderStatusEnum";
import { EVAL_ZERO, ordersFromProviders } from "../shared/intermediateObjects";
import { ProviderOrder } from "./ProviderTypes";
import chalk from "chalk";
import { queryObjects } from "node:v8";
import { logProvider } from "../shared/logger";


// const handlePaymentMessage = function (name: ProviderNames, ingredient: IngredientName, suppliedQuantity: number, cost: number) {
//   return console.log(chalk.bold.yellow(`\n[>] ${name} is handling the payment for the ${ingredient}, quantity: ${suppliedQuantity}, cost: ${cost}`));
// }
// const reduceIngredientStockMessage = function (name: ProviderNames, ingredient: IngredientName, quantity: number) {
//   return console.log(chalk.bold.yellow(`\t ${name} reduces the stock for ${ingredient} with ${quantity} units`));
// }
// const refillIngredientAmountMessage = function (name: ProviderNames, ingredient: IngredientName) {
//   return console.log(chalk.bold.yellow(`\t ${name}: The ingredient: ${ingredient} stock is bellow 20%`));
// }
// const noNeedToRefillMessage = function (name: ProviderNames, ingredient: IngredientName) {
//   return console.log(chalk.bold.yellow(`\t ${name}: The ingredient: ${ingredient} was refilled`));
// }
// const sendIngredientsMessage = function (name: ProviderNames, quantity: number, ingredient: IngredientName) {
//   return console.log(chalk.bold.yellow(`\t ${name} sends ${quantity} units of ${ingredient} to the Storage Handler`));
// }

// const addedFundsMessage = function (name: ProviderNames, amount: number) {
//   return console.log(chalk.bold.yellow(`\t ${name} added ${amount} to his funds`));
// }

// const receiveFundsMessage = function (name: ProviderNames, amount: number) {
//   return console.log(chalk.bold.yellow(`\t ${name} receives from the goFor ${amount} euros`));
// }



export class Provider {
  private id: UUID;  //each provider has an unique id
  public name: ProviderNames;  //the name of the provider
  public ingredients: ProviderIngredient[]; //Each Provider has an array of different ingredients, that each have a price and quantity.
  private funds: number; //each provider has his own funds


  constructor(name: ProviderNames, ingredients: ProviderIngredient[], funds: number) {
    this.id = randomUUID();
    this.name = name;
    this.ingredients = ingredients;
    this.funds = funds;
  }

  public handlePayment(order: Order, suppliedQuantity: number, cost: number, isFinalOrder: boolean): Promise<string> {
    const promise = new Promise<string>((resolve, reject) => {
      // handlePaymentMessage(this.name, order.ingredient, suppliedQuantity, cost); BEFORE CENTRALIZING MESSAGES
      logProvider(ProviderMessages.handlePaymentMessage(this.name, order.ingredient, suppliedQuantity, cost));
      this.sellIngredients(order.ingredient, suppliedQuantity, cost)
        .then(() => {
          return this.sendIngredients(order, suppliedQuantity, isFinalOrder);
        })
        .then(() => {
          return this.refillIngredientAmount(order.ingredient);
        })
        .then(() => {
          resolve(ProviderMessages.paymentReceived);
        })
        .catch((error) => reject(error));
    });
    return promise;
  }

  /**
   * This method checks if the requested quantity of the is available and reduces inventory.
   * @param order  - The order that the provider tries to fulfill
   * @returns A message that says that requested quantity is invalid invalidQuantity
   * @param quantity- The quantity that the provider can sell 
   * @remarks
   * - The inventory of that ingredient decreases with the order's ingredient quantity.
   * - It sets the new quantity. 
   * - If the quantity is is 0, then the refillIngredientAmount() is called 
   * - The method sendIngredients() should be called
   * @returns A message that says that an ingredient was sold.
   */
  private sellIngredients(ingredientName: IngredientName, quantity: number, cost: number): Promise<string> {
    const promise = new Promise<string>((resolve, reject) => {
      try {
        this.reduceIngredientStock(ingredientName, quantity);
        this.receiveFunds(cost);
        resolve(ProviderMessages.soldIngredient);
      } catch (error) {
        reject(error);
      }
    });

    return promise;
  }

  /**
 * This method reduces the stock of a chosen ingredient
 * @remarks It also updates the current stock of the ingredient
 * @param ingredientName - the ingredient's stock you want to reduce
 * @param quantity - The quantity wanted to be reduced from current inventory.
 * @returns a message that say the stock was reduced ingredientStockReduced;
 
 */
  private reduceIngredientStock(orderIngredientName: IngredientName, quantity: number): string {
    if (quantity < 0) {
      throw new Error(ErrorMessages.invalidQuantity);
    } else {
      const desiredIngredient = this.findIngredientByName(orderIngredientName);
      desiredIngredient!.quantity -= quantity;
      // reduceIngredientStockMessage(this.name, desiredIngredient.name, quantity) BEFORE CENTRALIZING MESSAGES
      if (quantity !== 0)
        logProvider(ProviderMessages.reduceIngredientStockMessage(this.name, desiredIngredient.name, quantity));
    }
    return ProviderMessages.ingredientStockReduced;
  }


  /**
 * This method calculates the current percentage of ingredient's quantity
 * @param ingredientName - the ingredient 
 * @returns the percentage of the ingredient's stock
 */
  private calculateStockPercentage(orderIngredientName: IngredientName): number {
    const desiredIngredient = this.findIngredientByName(orderIngredientName);
    const fullStock = desiredIngredient!.stockLimit;
    const currentStock = desiredIngredient.quantity;
    const percentage = (currentStock / fullStock) * 100;
    if (percentage < 0) {
      throw new Error(ErrorMessages.invalidPercentage);
    } else
      return percentage
  }



  /**
 * This method searches for a specific ingredient
 * @param ingredientName - the ingredient you want to search
 * @returns the searched ingredient
 */
  private findIngredientByName(ingredientName: IngredientName): ProviderIngredient {
    const desiredIngredient = this.ingredients.find((ingredient) => ingredient.name === ingredientName);
    if (desiredIngredient === undefined) {
      throw new Error(ErrorMessages.ingredientNotFound);
    }
    return desiredIngredient;
  }



  /**
   * This method restocks the ingredient inventory.
   * @param ingredientName - the name of the ingredient that you want to refill
   * @returns the message stockRefilled ,if the stock was refilled successfully 
   
   */
  private refillIngredientAmount(ingredientName: IngredientName): Promise<string> {
    const promise = new Promise<string>((resolve, reject) => {
      try {
        const ingredient = this.findIngredientByName(ingredientName);
        const missingQuantity = ingredient.stockLimit - ingredient.quantity;
        if (this.calculateStockPercentage(ingredientName) < 20) {
          // refillIngredientAmountMessage(this.name, ingredient.name) BEFORE CENTRALIZING MESSAGES
          logProvider(ProviderMessages.refillIngredientAmountMessage(this.name, ingredient.name))
          this.addQuantity(ingredient, missingQuantity);
          // noNeedToRefillMessage(this.name, ingredient.name) BEFORE CENTRALIZING MESSAGES
          logProvider(ProviderMessages.noNeedToRefillMessage(this.name, ingredient.name));
          resolve(ProviderMessages.stockRefilled);
        } else {
          resolve(ProviderMessages.noNeedToRefillStock);
        }

      } catch (error) {
        reject(error);
      }
    });

    return promise
  }

  /**
* This method adds funds to the goForFunds
* @param amount - the added you want to add to the ingredient's quantity
*               - if the amount is not a positive number then it @returns an error with invalidAmount
* @returns A message that tells that extra quantity was added for a specific ingredient
*/
  private addQuantity(ingredient: ProviderIngredient, amount: number): string {
    const smallestPositiveNumber: number = 0;
    if (amount >= smallestPositiveNumber) {
      ingredient.quantity += amount;
    } else
      throw new Error(ErrorMessages.invalidAmount);
    return ProviderMessages.addedQuantity;
  }



  //   /**
  // * This method checks the available quantity of an ingredient.
  // * @remarks - If the quantity of that ingredient is 0 , then the method refillIngredientAmount() is called.
  // * @param ingredient - the ingredient object
  // * @returns  The quantity currently  available for that ingredient.
  // */
  //   public checkIngredientQuantity(ingredient: ProviderIngredient): number {
  //     return ingredient.quantity;
  //   }

  //   /**
  // * This method checks the price of an ingredient.
  // * @param ingredient - the ingredient object
  // * @returns  The price for that ingredient.
  // */
  //   public checkIngredientPrice(ingredient: ProviderIngredient): number {
  //     return ingredient.price;
  //   }






  /**
* This method handles the delivery of ingredients to the Storage Handler after purchase.
* If the storage handler has the state BUSY, it tries to send the order after 2 minutes.
* @param order - The order associated with the purchase.
* @remarks - goFor complete purchase => goFor back to the available goFor[]
*          - Provider sends the ingredients back to the Storage Handler 
* @returns- An order object with a SHIPPING status and the sentQuantity, providerOrder //type ProviderOrder
* {
*     order: Order,
*     sentQuantity: number 
* }
* The status of the order will be complete when the order gets to the storage Handler
*/
  private sendIngredients(order: Order, quantity: number, isFinalOrder: boolean): Promise<Order> {
    const promise = new Promise<Order>((resolve, reject) => {
      try {
        const providerOrder: ProviderOrder = {
          order: order,
          sentQuantity: quantity,
          isFinalOrder: isFinalOrder
        }
        ordersFromProviders.push(providerOrder);
        resolve(order);
        if (quantity !== 0)
          logProvider(ProviderMessages.sendIngredientsMessage(this.name, quantity, order.ingredient));
      } catch (error) {
        reject(error);
      }
    });

    return promise;
  }

  /**
* This method adds money to the provider's funds
* @param amount - The amount o money to add to the provider's funds.
* @remarks -  This method increases the provider's funds.
*          - If the amount is NOT a positive number then:
* @returns - invalidAmount: a message that tells that the amount is invalid.        
* @returns - addedFunds: a message that tells that funds were added to the Provider's funds.        
*/
  private addFunds(amount: number): string {

    if (amount >= EVAL_ZERO) {
      this.funds += amount;
      //console.log(chalk.bold.yellow(`\t ${this.name} added ${amount} to his funds`));
      // addedFundsMessage(this.name, amount); BEFORE CENTRALIZING MESSAGES
      if (amount !== 0)
        logProvider(ProviderMessages.addedFundsMessage(this.name, amount));

    } else
      throw new Error(ErrorMessages.invalidAmount);
    return ProviderMessages.addedProviderFunds;
  }


  /**
* This method handles the payment from the GoFor.
* @param amount - The amount of money paid by the goFor.
* @remarks - It increases the funds of the provider  by calling the addFund() method.
* @returns - paymentReceived a message that tells that payment was added into the Provider's funds. 
*/
  private receiveFunds(amount: number): string {
    // receiveFundsMessage(this.name, amount); BEFORE CENTRALIZING MESSAGES
    if (amount !== 0)
      logProvider(ProviderMessages.receiveFundsMessage(this.name, amount));
    this.addFunds(amount);
    return ProviderMessages.paymentReceived;
  }

  public getIngredient() {

    return this.ingredients;
  }

}