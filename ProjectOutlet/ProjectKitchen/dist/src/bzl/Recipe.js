"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Recipe = void 0;
const uuid_1 = require("uuid");
class Recipe {
    productName;
    ingredientList;
    constructor(productName, ingredientList) {
        this.productName = productName;
        this.ingredientList = ingredientList;
        this.ingredientList.forEach((i) => {
            i.ingredientID = (0, uuid_1.v4)();
        });
    }
    /**
     * @returns {string} The name of the product that the recipe is describing
     */
    getProductName() {
        return this.productName;
    }
    /**
     * @returns {NewIngredientType[]} An array with all the ingredients and their specifications from the recipe
     */
    getIngredientList() {
        return this.ingredientList;
    }
}
exports.Recipe = Recipe;
