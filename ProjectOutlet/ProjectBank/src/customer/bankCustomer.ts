import { Card } from '../card';
import { consoleLogGreen, consoleLogRed, consoleLogYellow, ERR_CUSTOMER_AGE_INVALID, ERR_CUSTOMER_CARD_NOT_INSTANTIATED, ERR_CUSTOMER_NAME_INVALID } from '../const';
import { CustomerStates, TransactionStatuses } from '../enums';
import { getRandomNumber } from '../helpers';
import { Identifiable } from '../identifiable';
import { Order, Outlet, Product } from '../mocks';
import { MAX_CUSTOMER_TTL, MIN_CUSTOMER_TTL } from '../scripts/initialize/config';
import { BillType, CustomerConstructorInfo } from '../types';

/**
 * Customer class who orders Products and pays with Card.
 */
export class BankCustomer extends Identifiable {
    /**
     * Delay in milliseconds from the moment a Customer initiates payment until they leave and cancel the payment.
     */
    private TTL: number;
    /**
     * Customer's order containing ordered Products.
     */
    private ownOrder: Order;

    private name: string;
    private age: number;
    protected state: CustomerStates;

    /**
     * Customer's Card with which they pay for Orders.
     */
    private card: Card | null;
    /**
     * Object conatining a property 'aborted', signaling when a Customer cancels a payment, so it can propagate through the payment flow.
     */
    protected cancelSignal = {
        aborted: false
    };

    /**
     * When instantiating a Customer, the Card property is initially null.
     * Customer Card property is set by Issuer Bank by calling its createCardAccount method.
     */
    constructor(customerInfo: CustomerConstructorInfo) {
        super();

        // get random TTL
        this.TTL = getRandomNumber(MIN_CUSTOMER_TTL, MAX_CUSTOMER_TTL);
        // create Customer Order
        this.ownOrder = Order.createOrder(this.getId());

        if (!this.isValidName(customerInfo.name)) {  // name invalid
            throw new Error(ERR_CUSTOMER_NAME_INVALID);
        }
        this.name = customerInfo.name;

        if (!this.isValidAge(customerInfo.age)) {   // age invalid
            throw new Error(ERR_CUSTOMER_AGE_INVALID);
        }
        this.age = customerInfo.age;

        // initialize Customer state to idle
        this.state = CustomerStates.idle;
        // Card initially null until issued by Issuer Bank
        this.card = null;
    }

    /**
    * Sets customer state based on a Transaction's status.
    * Transaction is approved -> Customer state happy.
    * Otherwise -> Customer state sad.
    * 
    * @param transactionStatus - Transaction status based on which Customer's state is set.
    *
    * @returns Void.
    */
    private setStateByTransaction(transactionStatus: TransactionStatuses): void {
        const newCustomerState = transactionStatus === TransactionStatuses.approved ? CustomerStates.happy : CustomerStates.sad;
        this.setState(newCustomerState);
    }

    protected setState(state: CustomerStates) {
        this.state = state;
    }

    public setCard(card: Card) {
        this.card = card;
    }

    /**
     * Checks if a name string is a valid name.
     * A name is valid if it only contains letters and whitespaces.
     * 
     * @param name - Name string to be checked.
     *
     * @returns Boolean value indicating if name string is a valid name.
     */
    private isValidName(name: string): boolean {
        return /^[A-Za-z.'-\s]*$/.test(name);
    }

    /**
     * Checks if an age numeric value is a valid age.
     * An age is valid if it is an integer and it is bigger than 0.
     * 
     * @param age - Age number to be checked.
     *
     * @returns Boolean value indicating if age string is a valid age.
     */
    private isValidAge(age: number): boolean {
        return Number.isInteger(age) && age > 0;
    }

    /**
     * Adds a product to customer's order.
     * 
     * @param product - Product to add to Customer's Order.
     *
     * @returns Void.
     */
    public order(product: Product): void {
        this.ownOrder.entry.addProduct(product);
    }

    /**
     * Starts a payment with card data.
     * First method to call when initiating a payment.
     * 
     * Customer leaves and cancels payment after their TTL expires.
     *
     * @param outlet - Outlet in which the payment is made.
     * 
     * @returns Promise with void value. Customer accepts received Bill at the end of payment.
     */
    public async pay(outlet: Outlet): Promise<void> {
        console.log(consoleLogYellow, "[>] Customer " + this.getName() + " initiated payment.");

        // customer leaves after TTL expires
        let leaveTimeout = setTimeout(() => {
            this.setState(CustomerStates.expired);
            this.leave();
        }, this.getTTL());

        try {
            // update Customer state
            this.setState(CustomerStates.inProgress);

            // get Customer Card
            const customerCard = this.getCard();
            // get Customer Order
            const customerOrder: Order = this.ownOrder;
            const orderPrice = customerOrder.getOrderPrice();

            // pay to Outlet
            const bill: BillType = await outlet.pay(customerCard, orderPrice, this.cancelSignal);

            this.acceptBill(bill);
        } catch (e) {
            this.setState(CustomerStates.sad);
            console.log(consoleLogRed, (e as Error).message);
        } finally {
            // clear the cancel payment scheduled if payment completed before the Customer left
            clearTimeout(leaveTimeout);
        }
    }

    /**
     * Customer changes their state based on the Transaction's status.
     * 
     * @param bill - Bill containing JSON stringified Transaction.
     * 
     * @returns void.
     */
    public acceptBill(bill: BillType): void {
        // get Transaction from Bill
        const parsedTransaction = JSON.parse(bill.transaction);

        // set customer's state by the transaction's status
        this.setStateByTransaction(parsedTransaction.status);

        const consoleColour = parsedTransaction.status === TransactionStatuses.approved ? consoleLogGreen : consoleLogRed;
        console.log(consoleColour, "[>] Customer " + this.getName() + "'s state: " + this.getState());
        console.log(consoleLogYellow, "[>] Customer " + this.getName() + " finished payment.\n");
    }

    /**
     * Method to abort payment even if it is still in progress.
     * Sets the cancel signal to true and changes Customer's state to sad.
     *
     * @returns void.
     */
    protected leave(): void {
        console.log(consoleLogRed, "\n[>] Customer cancelled payment operation...");

        this.cancelSignal.aborted = true;
        this.setState(CustomerStates.sad);
    }

    public getOwnOrder() {
        return this.ownOrder;
    }

    public getTTL() {
        return this.TTL;
    }

    public getName() {
        return this.name;
    }

    public getAge() {
        return this.age;
    }

    public getState() {
        return this.state;
    }

    /**
     * @returns Customer Card. Throws Error if Card not instantiated.
     */
    public getCard(): Card {
        if (!this.card) {   // Card not instantiated
            throw new Error(ERR_CUSTOMER_CARD_NOT_INSTANTIATED);
        }
        return this.card;
    }
}