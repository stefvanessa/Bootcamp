import { Product } from "../mocks";
import { ProductInfo } from "../types";

/**
 * Creates a product.
 */
export function createProduct(productInfo: ProductInfo) {
    const product = new Product(productInfo);
    console.log("[>] Created new Product " + product.getName() + " with price of " + product.getPrice() + ".");

    return product;
}