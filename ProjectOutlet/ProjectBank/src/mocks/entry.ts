import { Product } from ".";

/**
 * Mock-up of an Entry in a Customer's Order.
 */
export class Entry {
    public products: Map<Product, number>;

    constructor() {
        this.products = new Map<Product, number>();
    }

    public addProduct(product: Product): void {
        if(this.products.has(product)) {
            this.increaseQuantity(product, this.products.get(product)! + 1);
        } else {
            this.products.set(product, 1);
        }
    }

    public increaseQuantity(product: Product, value: number) {
        if(this.products.has(product)) {
            this.products.set(product, value);
        }
    }
}