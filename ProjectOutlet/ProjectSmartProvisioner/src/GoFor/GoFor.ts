import { randomUUID, UUID } from "node:crypto";
import { OrderQueue } from "../Order/OrderQueue";
import { Order } from "../Order/OrderType";
import { OrderStatus } from "../Order/Enums/OrderStatusEnum";
import { OrderPriority } from "../Order/Enums/OrderPriorityEnum";
import { GoForState } from "./GoForState";
import {
    defaultOrder,
    defaultGoForFunds,
    defaultTTL,
    goForPoolInstance,
    GoForMessages
} from "../config/messagesConfig";
import { ErrorMessages } from "../config/messagesConfig";
import { ProviderWithIngredient } from "../Provider/ProviderWithIngredientType";
import { getProviders } from "../config/provider.config";
import { activeOrdersHandler, EVAL_ZERO } from "../shared/intermediateObjects";
import { Provider } from "../Provider/Provider";
import { logError, logNamedGoFor, logNamedGoForError } from "../shared/logger";
import { YourExport } from "../../../../config/outletWallet";

export class GoFor {
    public readonly id: UUID; //the unique id that each GoFor instance has.
    private order: Order; //the assigned order for the GoFor.
    // private targetProviders: SelectedProvider[]; // these are the providers that the GoFor must go to in order to complete the order.
    // Or it is string message, that indicates that no providers match the order.
    private status: GoForState; // The Status of the GoFor
    private TTL: number;    //The amount of time that a goFor is in the Active State.
    public goForFunds: number; //the amount of money that the GoFor has.
    private boughtQuantity: number;
    private totalSpent: number;

    constructor() {
        this.id = randomUUID();
        this.order = defaultOrder;
        this.status = GoForState.IDLE;
        this.TTL = defaultTTL;
        this.goForFunds = defaultGoForFunds;
        this.boughtQuantity = 0;
        this.totalSpent = 0;
    }

    /**
    * This method orchestrates the entire workflow of the goFor.
    * @remarks
    *  - It tries to retrieve an order by calling getOrder().
    *  - If no valid order is returned (a string message instead), it throws an error.
    *  - If a valid order is retrieved, it proceeds to buy the order by calling buyOrder().
    *  - If the process is successful, it returns the updated order.
    *  - If any error occurs during the process, it is caught and handled by handleError().
    * @returns
    *  - Order - the processed order after attempting to buy it
    *  - string - a message returned from the error handling flow
    */
    // public goToWork(): Order | string {
    //     console.log("GoFor goes to work");
    //     try {
    //         const assignedOrder = this.getOrder();
    //         if (typeof assignedOrder === "string") {
    //             throw new Error(assignedOrder);
    //         } else {

    //             this.buyOrder();
    //             return this.order;
    //         }
    //     } catch (error) {
    //         return this.handleError(error);
    //     }

    // }
    public goToWork(): Promise<Order | string> {
        const promise = new Promise<Order | string>((resolve, reject) => {
            //goToWorkMessage(); BEFORE CENTRALIZING
            logNamedGoFor(this, GoForMessages.goToWorkMessage());
            this.getOrder()
                .then((assignedOrder) => {
                    return this.buyOrder();
                })
                .then(() => {
                    this.sendGoForBackInThePool();
                    resolve(this.order);
                })
                .catch((error) => {
                    reject(this.handleError(error));
                });
        });
        return promise;
    }


    /**
* This method handles all errors that occur during the goFor workflow.
* @param error - the error thrown during execution
* @remarks
*  - It first checks if the received error is a valid Error instance.
*  - Based on the error message, it decides how to handle the situation:
*      - noOrdersInTheQueue → sends the goFor back to the pool
*      - goForWrongState → returns the corresponding message
*      - canNotCheckProviders → returns the corresponding message
*      - canNotCancelOrder → returns the corresponding message
*      - canNotPayOrder → resets the goFor and returns the message
*      - invalidAmount → resets the goFor and returns the message
*  - If the error is not recognized, it throws an unexpectedError.
* @returns
*  - a string message describing the result of the error handling flow
*/
    private handleError(error: unknown): string {
        // console.log("Errors are being handled here")
        if (!(error instanceof Error)) {
            throw new Error(ErrorMessages.canNotHandleError);
        }
        switch (error.message) {

            case ErrorMessages.noOrdersInTheQueue:
                console.log(error.message)
                return this.sendGoForBackInThePool();
            case ErrorMessages.goForWrongState:
                console.log(error.message)
                return ErrorMessages.goForWrongState;
            case ErrorMessages.canNotCheckProviders:
                console.log(error.message)
                return ErrorMessages.canNotCheckProviders;
            case ErrorMessages.canNotCancelOrder:
                console.log(error.message)
                return ErrorMessages.canNotCancelOrder;
            case ErrorMessages.canNotPayOrder:
                console.log(error.message)
                this.resetGoFor();
                return ErrorMessages.canNotPayOrder;
            case ErrorMessages.invalidAmount:
                console.log(error.message)
                this.resetGoFor();
                return ErrorMessages.invalidAmount;
            default:
                console.log(error.message)
                throw new Error(ErrorMessages.unexpectedError);
        }
    }

    /**
 * This method checks for orders in the Order Queue. 
 * @returns 
 * A boolean that indicates whether the queue is empty or not.
 * True if the queue has orders
 * False if the queue is empty;
 */
    private checkOrderQueue(): boolean {

        const orderQueue = OrderQueue.getInstance();
        if (orderQueue.queue.length === EVAL_ZERO) {
            return false;
        } else
            return true;
    }

    /**
 * This method checks if the goFor order attribute is set to default order
 * @returns 
 * A boolean that indicates whether the order attribute is set to defaultOrder or not.
 * - True if the order attribute is set to defaultOrder,
 * - False if the order attribute is set to a different order
 */
    private checkDefaultOrder(): boolean {
        if (this.order === defaultOrder) {
            return true;
        } else
            return false;
    }

    /**
 * This method checks if the goFor status attribute is set to IDLE
 * @returns 
 * A boolean that indicates whether the status attribute is set to IDLE or not.
 * - True if the status attribute is set to ACTIVE
 * - False if the status attribute is set to IDLE
 */
    private checkIdle(): boolean {
        if (this.status === GoForState.ACTIVE)
            return false;
        else
            return true;
    }



    /**
 * This method retrieves head order from the Order Queue and sets it to the goFor' order attribute.
 * @remarks
 * It calls the checkOrders(), and if it different then false then :
 * It calls dequeue() from the Order Queue that returns an the head of the queue.
 * It sets the GoFor  attribute order with the order returned by dequeue().  
 * @returns 
 * The order object assigned to the GoFor.
 * 
 @remarks
* If checkOrders() returns False then: 

* @returns  or string with a message  if the queue is empty(noOrdersInTheQueue).
*/
    private getOrder(): Promise<Order> {
        const orderQueue = OrderQueue.getInstance();
        const promise = new Promise<Order>((resolve, reject) => {
            setTimeout(() => {
                if (!this.checkOrderQueue()) {
                    //this.sendGoForBackInThePool();
                    reject(new Error(ErrorMessages.noOrdersInTheQueue));
                    return;
                } else if (this.checkIdle()) {
                    reject(new Error(ErrorMessages.goForWrongState));
                    return;
                } else {
                    const assignedOrder = orderQueue.dequeue();

                    if (assignedOrder instanceof Error) {
                        reject(new Error(ErrorMessages.canNotAssignOrder));
                        return GoForMessages.canNotAssignOrder;
                    } else {
                        assignedOrder.status = OrderStatus.PROCESSING;
                        this.order = assignedOrder;
                        // getOrderMessage(this.order.id); BEFORE CENTRALIZING MESSAGES
                        logNamedGoFor(this, GoForMessages.getOrderMessage(this.order.id, this.order.ingredient));
                        resolve(this.order);
                    }
                }
            }, this.TTL);
        });

        return promise;
    }

    /**
    * This method buys the current order based on its priority.
    * @remarks
    *  - It first checks if the goFor has a real order assigned.
    *  - If the order is BATCH, it calls handleBatchOrder().
    *  - If the order is URGENT, it calls handleUrgentOrder().
    * @returns
    *  - batchOrderPaid - if the batch order flow was executed
    *  - urgentOrderPaid - if the urgent order flow was executed
    *  - paidMessage - fallback returned value
    *  - An Error with canNotCheckProviders - if the order was not set yet.
    */
    private buyOrder(): Promise<string> {
        // buyOrderMessage(); BEFORE CENTRALIZING MESSAGES
        logNamedGoFor(this, GoForMessages.buyOrderMessage());
        const promise = new Promise<string>((resolve, reject) => {

            if (this.checkDefaultOrder() === true) {
                reject(new Error(ErrorMessages.canNotCheckProviders));
                return;
            } else if (this.order.priority === OrderPriority.BATCH) {
                const result = this.handleBatchOrder();
                resolve(result);
            } else if (this.order.priority === OrderPriority.URGENT) {
                const result = this.handleUrgentOrder();
                resolve(result);
            } else {
                reject(new Error(ErrorMessages.canNotCheckProviders));
            }


        });
        return promise;
    }



    /**
    * This method gets all providers that have the requested ingredient available in stock.
    * @remarks
    *  - This method iterates through the array with all providers.
    *  - It searches each provider ingredients and checks if the ordered ingredient exists and its quantity is greater than 0.
    *  - When it finds the ordered ingredient, it creates an object that stores the provider and the searched ingredient.
    *  - After the object is created, it adds the object to an array that contains all providers that can currently supply the required ingredient.
    * @returns
    *  - an array with objects that store the provider and the requested ingredient.
    */
    private getProvidersWithIngredient(): ProviderWithIngredient[] {
        const providers = getProviders();
        const result: ProviderWithIngredient[] = [];
        // getProvidersWithIngredientMessage(this.order.ingredient) BEFORE CENTRALIZING MESSAGES
        logNamedGoFor(this, GoForMessages.getProvidersWithIngredientMessage(this.order.ingredient));
        for (const provider of providers) {     //iterates through the list of providers
            const ingredient = provider.ingredients.find((ing) => ing.name === this.order.ingredient && ing.quantity > EVAL_ZERO) // and tries to find all providers that have the order ingredient available
            if (ingredient) {    // if ingredient is not undefined , then the provider and the ingredient is pushed in the result array 
                // foundIngredientMessage(provider.name); BEFORE CENTRALIZING MESSAGES
                logNamedGoFor(this, GoForMessages.foundIngredientMessage(provider.name));
                result.push({ provider, ingredient });
            } else
                // ingredientNotFoundAtThisProviderMessage(provider.name); BEFORE CENTRALIZING MESSAGES
                logNamedGoFor(this, GoForMessages.ingredientNotFoundAtThisProviderMessage(provider.name));
            // if the provider does not have the ingredient, then it logs that this provider can not supply the ingredient
        }
        return result;
    }


    /**
* This method gets the ordered ingredient from a specific provider.
* @param provider - the provider from which the ingredient is searched
* @remarks
*  - It searches the provider ingredients for the ingredient from the current order.
*  - It only returns the ingredient if its quantity is greater than 0.
* @returns
*  - the provider ingredient object - if the provider has the ingredient in stock
*  - undefined - if the provider does not have the ingredient in stock
*/
    private getOrderIngredientFromProvider(provider: Provider) {
        const result = provider.ingredients.find((ing) => ing.name === this.order.ingredient && ing.quantity >= EVAL_ZERO);
        return result;
    }



    /**
   * This method sorts providers by ingredient price from lowest to highest.
   * @param providersWithIngredient - an array that contains all providers that have the ordered ingredient
   * @remarks
   *  - It creates a shallow copy of the received array.
   *  - It sorts the providers based on the price of the ordered ingredient.
   *  - This method is used for BATCH orders, where GoFor buys from the cheapest providers first.
   * @returns
   *  - the sorted array of providers with ingredient, ordered by price ascending.
   */
    private sortProvidersByPrice(providersWithIngredient: ProviderWithIngredient[]): ProviderWithIngredient[] {
        //if the order is has Batch priority , then, sort the providers that have that ingredient by price, from the lowest price to the highest.
        const sortedArray = [...providersWithIngredient].sort(  //creates a shallow copy of the array that have the providers that have the ingredient, so it does not modify the original array.
            (provider1, provider2) => provider1.ingredient.price - provider2.ingredient.price
        )

        // console.log(sortProvidersByPriceMessageStart); BEFORE CENTRALIZING MESSAGES
        logNamedGoFor(this, GoForMessages.sortProvidersByPriceMessageStart);
        sortedArray.forEach((provider) => {
            // sortProvidersByPriceMessage(provider.provider.name, provider.ingredient.price) BEFORE CENTRALIZING MESSAGES
            logNamedGoFor(this, GoForMessages.sortProvidersByPriceMessage(provider.provider.name, provider.ingredient.price))
        })

        return sortedArray;  // return all the providers that can fulfill the order, sorted by price
    }



    /**
    * This method buys the ingredient for a BATCH order from multiple providers.
    * @param providersWithIngredient - an array that contains all providers that have the ordered ingredient, already sorted by price
    * @remarks
    *  - It iterates through each provider from providersWithIngredient.
    *  - For each provider, it gets the remaining quantity needed for the order.
    *  - It takes the maximum possible quantity that the provider can supply, without exceeding the remaining quantity.
    *  - It calculates the cost for that quantity.
    *  - It determines if the current provider is the last one involved in the order.
    *  - It ensures the goFor has enough funds and then pays the provider.
    *  - The loop stops when the order quantity is fulfilled or when all providers were checked.
    * @returns
    *  - batchOrderPaid - after the batch purchase flow was executed.
    */
    // private buyFromProvidersForBatch(providersWithIngredient: ProviderWithIngredient[]): string {

    //     for (let i = 0; i < providersWithIngredient.length; i++) {

    //         const item = providersWithIngredient[i]!;
    //         if (this.isOrderQuantityFulfilled() === false) {
    //             const currentIngredient = this.getOrderIngredientFromProvider(item.provider);
    //             if (!currentIngredient) {
    //                 continue;
    //             } else {
    //                 const remainingQuantity = this.getRemainingQuantity();
    //                 const suppliedQuantity = Math.min(currentIngredient.quantity, remainingQuantity);
    //                 if (suppliedQuantity <= EVAL_ZERO) {
    //                     continue;
    //                 } else {
    //                     const cost = suppliedQuantity * currentIngredient.price;
    //                     const willCompleteOrder: boolean = suppliedQuantity === remainingQuantity;
    //                     const isLastProviderInArray: boolean = i === providersWithIngredient.length - 1;
    //                     const isLastProvider: boolean = willCompleteOrder || isLastProviderInArray;
    //                     this.ensureEnoughFunds(cost);
    //                     this.payForIngredient(item.provider, suppliedQuantity, cost, isLastProvider); // await
    //                 }

    //             }

    //         } else {
    //             break;
    //         }
    //     }
    //     return batchOrderPaid;
    // }

    private buyFromProvidersForBatch(providersWithIngredient: ProviderWithIngredient[]): Promise<string> {
        const promise = new Promise<string>((resolve, reject) => {
            setTimeout(() => {
                // console.log(buyFromProvidersForBatchMessage); BEFORE CENTRALIZING MESSAGES
                logNamedGoFor(this, GoForMessages.buyFromProvidersForBatchMessage);
                const processProvider = (i: number): void => {
                    if (i >= providersWithIngredient.length || this.isOrderQuantityFulfilled()) {
                        resolve(GoForMessages.batchOrderPaid);
                    } else {
                        const item = providersWithIngredient[i]!;
                        const currentIngredient = this.getOrderIngredientFromProvider(item.provider);

                        if (!currentIngredient) {
                            processProvider(i + 1);
                        } else {
                            const remainingQuantity = this.getRemainingQuantity();
                            const suppliedQuantity = Math.min(currentIngredient.quantity, remainingQuantity);

                            if (suppliedQuantity <= EVAL_ZERO) {
                                processProvider(i + 1);
                            } else {
                                const cost = suppliedQuantity * currentIngredient.price;
                                const willCompleteOrder: boolean = suppliedQuantity === remainingQuantity;
                                const isLastProviderInArray: boolean = i === providersWithIngredient.length - 1;
                                const isLastProvider: boolean = willCompleteOrder || isLastProviderInArray;


                                this.ensureEnoughFunds(cost);

                                this.payForIngredient(item.provider, suppliedQuantity, cost, isLastProvider)
                                    .then(() => processProvider(i + 1))
                                    .catch((error) => reject(error));
                            }
                        }
                    }

                };


                processProvider(0);
            }, this.TTL)
        });
        return promise;
    }


    /**
    * This method buys the ingredient for an URGENT order from one provider.
    * @param provider - the current provider checked in the providers list
    * @param currentIndex - the index of the current provider in the providers list
    * @param totalProviders - the total number of providers from the providers list
    * @remarks
    *  - It checks if the provider has the ordered ingredient available in stock.
    *  - It calculates the remaining quantity needed for the order.
    *  - It takes the maximum possible quantity from the current provider.
    *  - It calculates the cost for the supplied quantity.
    *  - It determines if the current provider is the last provider involved in the order.
    *  - It ensures the goFor has enough funds and then pays the provider.
    * @returns
    *  - urgentOrderPaid - if the provider supplied a valid quantity
    *  - providerCanNotSupplyIngredient - if the provider cannot supply the ingredient
    */
    // private buyFromProviderFroUrgent(provider: Provider, currentIndex: number, totalProviders: number): string {
    //     const providerIngredient = this.getOrderIngredientFromProvider(provider);
    //     if (!providerIngredient) {
    //         return providerCanNotSupplyIngredient;
    //     } else {
    //         const remainingQuantity = this.getRemainingQuantity();
    //         const suppliedQuantity = Math.min(providerIngredient.quantity, remainingQuantity);
    //         if (suppliedQuantity <= EVAL_ZERO) {
    //             return providerCanNotSupplyIngredient;
    //         } else {
    //             const cost = suppliedQuantity * providerIngredient.price;
    //             const willCompleteOrder = suppliedQuantity === remainingQuantity;
    //             const isLastProviderInArray = currentIndex === totalProviders - 1;
    //             const isLastProvider = willCompleteOrder || isLastProviderInArray;
    //             this.ensureEnoughFunds(cost);
    //             this.payForIngredient(provider, suppliedQuantity, cost, isLastProvider);
    //             return urgentOrderPaid;
    //         }

    //     }

    // }


    //promise version of the method that buys the ingredient for an URGENT order from one provider.
    private buyFromProviderForUrgent(provider: Provider, currentIndex: number, totalProviders: number): Promise<string> {
        // console.log(buyFromProvidersForUrgentMessage) BEFORE CENTRALIZING MESSAGES

        const promise = new Promise<string>((resolve, reject) => {
            setTimeout(() => {
                const providerIngredient = this.getOrderIngredientFromProvider(provider);
                if (!providerIngredient) {
                    logNamedGoFor(this, GoForMessages.buyFromProvidersForUrgentMessage(this.order.ingredient, provider.name))
                    resolve(GoForMessages.providerCanNotSupplyIngredient);
                } else {

                    const remainingQuantity = this.getRemainingQuantity();
                    const suppliedQuantity = Math.min(providerIngredient.quantity, remainingQuantity);
                    //console.log(`${provider.name}, -- supplied quantity ${suppliedQuantity}`)
                    if (suppliedQuantity <= EVAL_ZERO) {

                        if (currentIndex === totalProviders - 1) {
                            if (this.boughtQuantity !== 0) {
                                console.log("I am the last provider from the list but i do not have the ingredient ");
                                this.payForIngredient(provider, suppliedQuantity, 0, true)
                                    .then(() => resolve(GoForMessages.urgentOrderPaid))
                                    .catch((error) => reject(error));
                            } else {
                                resolve(GoForMessages.providerCanNotSupplyIngredient);
                            }


                        } else
                            resolve(GoForMessages.providerCanNotSupplyIngredient);
                    } else {
                        logNamedGoFor(this, GoForMessages.foundIngredientMessage(provider.name));
                        const cost = suppliedQuantity * providerIngredient.price;
                        const willCompleteOrder = suppliedQuantity === remainingQuantity;
                        const isLastProviderInArray = currentIndex === totalProviders - 1;
                        const isLastProvider = willCompleteOrder || isLastProviderInArray;
                        this.ensureEnoughFunds(cost);
                        this.payForIngredient(provider, suppliedQuantity, cost, isLastProvider)
                            .then(() => resolve(GoForMessages.urgentOrderPaid))
                            .catch((error) => reject(error));
                    }
                }
            }, this.TTL);
        })

        return promise;
    }

    /**
* This method handles a BATCH order.
* @remarks
*  - It gets all providers that have the requested ingredient.
*  - If no providers were found, it cancels the order.
*  - Otherwise, it sorts the matched providers by price.
*  - Then it buys the ingredient from providers, starting with the cheapest one.
*  - After the buying flow is completed, it finalizes the order status.
* @returns
*  - orderCanceled - if no providers can supply the requested ingredient
*  - handlingBatchOrder - if the batch order flow was handled
*/
    private handleBatchOrder(): Promise<string> {
        // console.log(handleBatchOrderMessage); BEFORE CENTRALIZING MESSAGES
        logNamedGoFor(this, GoForMessages.handleBatchOrderMessage);
        const promise = new Promise<string>((resolve, reject) => {
            setTimeout(() => {
                const matchedProviders = this.getProvidersWithIngredient();
                if (matchedProviders.length === EVAL_ZERO) {
                    this.finalizeOrderStatus();
                    resolve(GoForMessages.orderCanceled);
                } else {
                    const sortedProviders = this.sortProvidersByPrice(matchedProviders);
                    this.buyFromProvidersForBatch(sortedProviders)
                        .then(() => {
                            this.finalizeOrderStatus();
                            resolve(GoForMessages.handlingBatchOrder);
                        })
                        .catch((error) => reject(error));
                }
            }, this.TTL)
        });
        return promise;
    }



    /**
* This method handles an URGENT order.
* @remarks
*  - It iterates through the providers in their existing order.
*  - It tries to buy the ingredient from each provider until the order quantity is fulfilled or all providers were checked.
*  - It does not sort providers by price.
*  - After the buying flow is completed, it finalizes the order status.
* @returns
*  - handlingUrgentOrder - if the urgent order flow was handled
*/
    // private handleUrgentOrder(): string {
    //     const providers = getProviders();
    //     for (let i = 0; i < providers.length; i++) {
    //         const provider = providers[i]!;
    //         if (this.isOrderQuantityFulfilled() === false) {
    //             this.buyFromProviderFroUrgent(provider, i, providers.length); //await 
    //         } else {
    //             break;
    //         }
    //     }
    //     this.finalizeOrderStatus();
    //     return handlingUrgentOrder;
    // }

    private handleUrgentOrder(): Promise<string> {
        // console.log(handleUrgentOrderMessage); BEFORE CENTRALIZING MESSAGES
        logNamedGoFor(this, GoForMessages.handleUrgentOrderMessage);
        const promise = new Promise<string>((resolve, reject) => {
            setTimeout(() => {
                const providers = getProviders();

                const processProvider = (i: number): void => {
                    if (i >= providers.length || this.isOrderQuantityFulfilled()) {
                        this.finalizeOrderStatus();
                        resolve(GoForMessages.handlingUrgentOrder);
                    } else {
                        const provider = providers[i]!;
                        if (this.isOrderQuantityFulfilled() === false) {
                            this.buyFromProviderForUrgent(provider, i, providers.length)
                                .then(() => processProvider(i + 1))
                                .catch((error) => reject(error));
                        }
                        // else {
                        //     this.finalizeOrderStatus();
                        //     resolve(handlingUrgentOrder);
                        // }
                    }
                };

                processProvider(0);
            }, this.TTL)
        });
        return promise;
    }
    /**
* This method calculates the remaining quantity that still needs to be bought for the current order.
* @returns
*  - the difference between the required quantity of the order and the already bought quantity.
*/
    private getRemainingQuantity(): number {
        const result = this.order.requiredQuantity - this.boughtQuantity;
        return result;
    }


    /**
    * This method checks if the order quantity is fulfilled or not.
    * @returns boolean
    *  - true - if the boughtQuantity is equal to the requiredQuantity of the order
    *  - false - if the boughtQuantity is NOT equal to the requiredQuantity of the order
    */
    private isOrderQuantityFulfilled(): boolean {
        if (this.boughtQuantity === this.order.requiredQuantity)
            return true;
        else
            return false;

    }


    /**
    * This method makes sure that the goFor has enough money to complete the purchase.
    * @param cost - the amount needed for the current purchase
    * @remarks
    *  - If the goFor does not have enough money, then it adds extra funds by calling addFunds().
    *  - It keeps adding funds until the current cost can be covered.
    * @returns
    *  - goForHasEnoughMoney - when the goFor has enough funds for the purchase.
    */
    private ensureEnoughFunds(cost: number): string {
        const extraFunds: number = 100;
        while (this.goForFunds < cost) {
            this.addFunds(extraFunds);
        }
        return GoForMessages.goForHasEnoughMoney;
    }





    /**
    * This method handles the canceled orders.
    * @remarks
    *  - The order is canceled when no quantity was bought.
    *  - In this case, the order status is changed to CANCELLED.
    * @returns
    *  - orderCanceled - if the order was canceled successfully
    *  - An Error with canNotCancelOrder - if part of the order was already bought.
    */
    private manageCanceledOrder(): string {
        if (this.boughtQuantity === EVAL_ZERO) {
            //no providers can fulfill the order, because  they do not have the ingredient
            this.order.status = OrderStatus.CANCELLED;
            activeOrdersHandler.delete(this.order.id)
            // console.log(manageCanceledOrderMessage); BEFORE CENTRALIZING MESSAGES
            logNamedGoForError(this, GoForMessages.manageCanceledOrderMessage(this.order.ingredient));
            return GoForMessages.orderCanceled;
        } else
            throw new Error(ErrorMessages.canNotCancelOrder);
    }

    /**
    * This method resets the goFor instance by setting all the goFor attributes back to default.
    * @remarks
    *  - It resets the order back to defaultOrder.
    *  - It resets the state back to IDLE.
    *  - It resets TTL, funds, boughtQuantity and totalSpent back to their default values.
    * @returns
    *  - A message that tells that the goFor was reset successfully.
    */
    private resetGoFor(): string {
        this.order = defaultOrder;
        this.status = GoForState.IDLE;
        this.TTL = defaultTTL;
        this.goForFunds = defaultGoForFunds;
        this.boughtQuantity = 0;
        this.totalSpent = 0;
        return GoForMessages.goForWasReset;
    }

    /**
    * This method adds the goFor instance back to the GoForPool and resets it.
    * @remarks
    *  - It first resets the goFor by calling resetGoFor().
    *  - Then it adds the goFor back to the pool by calling addGoFor().
    * @returns
    *  - A message that tells that the goFor was added back to the GoForPool.
    */
    private sendGoForBackInThePool(): string {
        this.resetGoFor();
        goForPoolInstance.addGoFor(this);
        return GoForMessages.goForBackInThePool;
    }

    /**
    * This method adds funds to the goForFunds.
    * @param amount - the amount you want to add to the goForFunds
    * @remarks
    *  - If the amount is a positive number or 0, it is added to goForFunds.
    *  - If the amount is negative, it throws an error.
    * @returns
    *  - A message that tells that funds were added to the GoFor Funds.
    *  - An Error with invalidAmount - if the amount is negative.
    */
    private addFunds(amount: number): string {

        if (amount >= EVAL_ZERO) {
            this.goForFunds += amount;
        } else
            throw new Error(ErrorMessages.invalidAmount);
        return GoForMessages.addedGoForFunds;
    }

    /**
    * This method removes funds from the goForFunds when a purchase occurs.
    * @param amount - the cost of the purchase
    * @remarks
    *  - If the amount is a positive number or 0 and the goFor has enough available funds, the amount is removed.
    *  - If the amount is invalid or greater than the available funds, it throws an error.
    * @returns
    *  - A message that tells that funds were removed from the GoFor Funds.
    *  - An Error with invalidAmount - if the amount is invalid.
    */
    private removeFunds(amount: number): string {
        if (amount >= EVAL_ZERO && amount <= this.goForFunds) {
            this.goForFunds -= amount;
        } else
            throw new Error(ErrorMessages.invalidAmount);
        return GoForMessages.removedFunds;
    }

    /**
    * This method handles the payment transaction with the provider.
    * @param provider - the provider that will receive the payment
    * @param suppliedQuantity - the quantity bought from the provider
    * @param cost - the cost of the bought quantity
    * @param isLastProvider - tells the provider if this is the last provider involved in the order
    * @remarks
    *  - It makes sure the goFor has enough money for the current purchase.
    *  - It removes the required funds from goForFunds.
    *  - It calls provider.handlePayment() to send the order data to the provider.
    *  - It updates boughtQuantity and totalSpent.
    * @returns
    *  - paidMessage - if the payment flow was executed successfully.
    */
    private payForIngredient(provider: Provider, suppliedQuantity: number, cost: number, isLastProvider: boolean): Promise<string> {
        const promise = new Promise<string>((resolve, reject) => {
            setTimeout(() => {
                try {
                    // payForIngredientMessage(cost, provider.name, this.order.ingredient); BEFORE CENTRALIZING MESSAGES
                    logNamedGoFor(this, GoForMessages.payForIngredientMessage(cost, provider.name, this.order.ingredient));
                    this.ensureEnoughFunds(cost);
                    this.removeFunds(cost);
                    // provider.handlePayment(this.order, suppliedQuantity, cost, isLastProvider)
                    // this.boughtQuantity += suppliedQuantity;
                    // this.totalSpent += cost;
                    provider.handlePayment(this.order, suppliedQuantity, cost, isLastProvider).then(() => {
                        this.boughtQuantity += suppliedQuantity;
                        this.totalSpent += cost;
                        resolve(GoForMessages.paidMessage);
                    }).catch((error) => {
                        reject(error);
                    });

                    //resolve(paidMessage);
                } catch (error) {
                    console.log(error);
                    reject(error);
                }
            }, this.TTL)
        });

        return promise;
    }

    /**
    * This method changes the order state from PROCESSING to PAID, PARTIAL_PAID or CANCELLED.
    * @remarks
    *  - If no quantity was bought, the order is canceled.
    *  - If the full order quantity was bought, the order status changes to PAID.
    *  - If only part of the order quantity was bought, the order status changes to PARTIAL_PAID.
    * @returns
    *  - orderCanceled - if no quantity was bought
    *  - orderStatusChanged - if the order status was updated to PAID or PARTIAL_PAID
    */
    private finalizeOrderStatus(): string {
        if (this.boughtQuantity === EVAL_ZERO) {
            this.manageCanceledOrder();
            return GoForMessages.orderCanceled;
        }
        if (this.isOrderQuantityFulfilled()) {
            this.order.status = OrderStatus.PAID;
            return GoForMessages.orderStatusChanged
        } else {
            this.order.status = OrderStatus.PARTIAL_PAID;
            return GoForMessages.orderStatusChanged;
        }
    }


    public getGoForOrder() {
        return this.order;
    }
    public setStatus(newState: GoForState) {
        this.status = newState;
    }

    public getStatus() {
        return this.status;
    }


}