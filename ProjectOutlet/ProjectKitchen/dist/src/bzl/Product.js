"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const uuid_1 = require("uuid");
const Recipe_1 = require("./Recipe");
const enums_1 = require("../enums/enums");
class Product {
    productID;
    name;
    recipe;
    productState;
    constructor(recipe) {
        this.productID = (0, uuid_1.v4)();
        this.productState = enums_1.ProductStateEnum.new;
        this.name = recipe.getProductName();
        this.recipe = recipe;
    }
    /**
     * Creates a new Product instance based on the this product
     * @returns {Product} The created product that matches all the member of the this product, except the id
     */
    createProduct() {
        const newRecipe = new Recipe_1.Recipe(this.recipe.getProductName(), this.recipe.getIngredientList());
        const newProduct = new Product(newRecipe);
        newProduct.setProductState(this.productState);
        return newProduct;
    }
    /**
     * @returns {Recipe} The recipe of the product
     */
    getRecipe() {
        return this.recipe;
    }
    /**
    * @returns The name of the product
    */
    getName() {
        return this.name;
    }
    /**
    * @returns The ID of the product
    */
    getProductID() {
        return this.productID;
    }
    /**
    * @returns The state of the product
    */
    getProductState() {
        return this.productState;
    }
    /**
     * Changes the state of the product with the provided state
     * @param productState The new state for the product
     * @returns {void}
     */
    setProductState(productState) {
        this.productState = productState;
    }
}
exports.Product = Product;
