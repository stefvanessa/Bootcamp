"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
let mockProduct;
let mockRecipe;
beforeEach(() => {
    const ingredient1 = { productID: "productID", ingredientID: "", name: 'rosii', finalIngredientName: "sos de rosii" };
    mockRecipe = { getIngredientList: () => [ingredient1], getProductName: () => 'product' },
        mockProduct = {
            productID: "productID",
            productState: enums_1.ProductStateEnum.new,
            name: "product",
            recipe: mockRecipe,
        };
});
it("creates a new product", () => {
    const product = new bzl_1.Product(mockRecipe);
    const expected = {
        productID: expect.any(String),
        name: product.getName(),
        productState: product.getProductState(),
        recipe: expect.any(bzl_1.Recipe),
    };
    expect(product.createProduct()).toMatchObject(expected);
});
