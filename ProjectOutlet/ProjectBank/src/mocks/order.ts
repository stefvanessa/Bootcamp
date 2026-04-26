import { Entry, Product } from ".";
import { Identifiable } from "../identifiable";

/**
 * Mock-up of a Customer's Order.
 */
export class Order extends Identifiable {
    public orderNumber: number;
    public customerId: string;
    public entry: Entry;

    private constructor(orderNumber: number, customerId: string) {
        super();

        this.orderNumber = orderNumber;
        this.customerId = customerId;
        this.entry = new Entry();
    }

    /**
     * Gets the price of an Order.
     * 
     * @param order - Order which to get price from.
     * 
     * @returns The Order's price.
     */
    public getOrderPrice(): number {
        // get Order entry
        const orderEntry: Entry = this.entry;
        // get Order Products list
        const orderProducts: Map<Product, number> = orderEntry.products;

        // initialize Order price
        let orderPrice = 0;

        // iterate through ordered Products
        for (const [product, productQuantity] of orderProducts.entries()) {
            orderPrice += product.getPrice() * productQuantity;
        }

        return orderPrice;
    }

    public static createOrder(customerId: string): Order {
        return new Order(Math.floor(Math.random() * 100), customerId);
    }

    public addEntry(entry: Entry) {
        this.entry = entry;
    }

    public removeEntry(entry: Entry) {
        this.entry = new Entry();
    }
}