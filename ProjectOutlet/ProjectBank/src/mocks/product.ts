import { ProductInfo } from "../types";

/**
 * Mock-up of a Product that can be ordered by a Customer.
 */
export class Product {
    private name: string;
    private price: number;

    constructor(productInfo: ProductInfo) {
        this.name = productInfo.name;
        this.price = productInfo.price;
    }

    public getName() {
        return this.name;
    }

    public getPrice() {
        return this.price;
    }
}