"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const defaultProductConfig_1 = require("../src/config/defaultProductConfig");
const orderMessages_1 = require("../src/infoMessages/orderMessages");
jest.useFakeTimers();
let mockRecipe;
let mockProduct1;
let mockProduct2;
let mockOrder;
const customerID = "customerID";
const validProductQuantity = 2;
const invalidProductQuantity = 0;
beforeEach(() => {
    const ingredient1 = { productID: "productID", ingredientID: "", name: 'rosii', finalIngredientName: "sos de rosii" };
    mockRecipe = { getIngredientList: () => [ingredient1], getProductName: () => 'product1' },
        mockProduct1 = {
            name: 'product1',
            productID: "product1ID",
            productState: enums_1.ProductStateEnum.inProgress,
            getProductState: () => enums_1.ProductStateEnum.inProgress,
        };
    mockProduct2 = {
        name: 'product2',
        productID: "product2ID",
        productState: enums_1.ProductStateEnum.incomplete,
        getProductState: () => enums_1.ProductStateEnum.incomplete,
    };
    mockOrder = new bzl_1.Order(customerID);
});
describe("adds a new product to the order", () => {
    it("adds a product with name = 'salata', quantity = 10", () => {
        const product = new bzl_1.Product(mockRecipe);
        mockOrder["setExtendedEntries"] = jest.fn();
        expect(mockOrder.addEntry(product, validProductQuantity)).toBe(orderMessages_1.ENTRY_ADDED);
    });
    it(`throws an Error when attempting to create a product with quantity less than ${defaultProductConfig_1.MIN_PRODUCT_QUANTITY}`, () => {
        const product = new bzl_1.Product(mockRecipe);
        mockOrder["setExtendedEntries"] = jest.fn();
        expect(mockOrder.addEntry(product, invalidProductQuantity)).toBe(orderMessages_1.PROVIDED_QUANTITY_IS_INVALID);
    });
});
describe("removes a product from the order based on it's ID", () => {
    it("removes the product with the productID = 'product2ID' from the order", () => {
        mockOrder["entries"].set("product1ID", { product: mockProduct1, quantity: 1 });
        mockOrder["entries"].set("product2ID", { product: mockProduct2, quantity: 3 });
        expect(mockOrder.removeEntry("product2ID")).toBe(orderMessages_1.ENTRY_REMOVED);
    });
    it("does not find a product with the given ID", () => {
        mockOrder["entries"].set("product1ID", { product: mockProduct1, quantity: 1 });
        mockOrder["entries"].set("product2ID", { product: mockProduct2, quantity: 3 });
        expect(mockOrder.removeEntry("product3ID")).toBe(orderMessages_1.ENTRY_DOES_NOT_EXIST);
    });
});
