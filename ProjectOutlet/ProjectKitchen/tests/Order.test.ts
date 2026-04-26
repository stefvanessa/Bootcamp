import { Order, Recipe, Product } from "../src/bzl";
import { OrderStatusEnum, ProductStateEnum } from "../src/enums/enums";
import { CompletedIngredientType } from "../src/types/types";
import { MIN_PRODUCT_QUANTITY } from "../src/config/defaultProductConfig";
import { ENTRY_ADDED, PROVIDED_QUANTITY_IS_INVALID, ENTRY_REMOVED, ENTRY_DOES_NOT_EXIST } from "../src/infoMessages/orderMessages";

jest.useFakeTimers()
let mockRecipe: Recipe;
let mockProduct1: Product
let mockProduct2: Product
let mockOrder: Order
const customerID: string = "customerID";

const validProductQuantity = 2;
const invalidProductQuantity = 0;


beforeEach(() => {
    const ingredient1 = { productID: "productID", ingredientID: "", name: 'rosii', finalIngredientName: "sos de rosii"} as unknown as CompletedIngredientType;
    mockRecipe = {getIngredientList: () => [ingredient1], getProductName: () => 'product1'} as unknown as Recipe,
    mockProduct1 = {
        name: 'product1',
        productID: "product1ID",
        productState: ProductStateEnum.inProgress,
        getProductState: () => ProductStateEnum.inProgress,
    } as unknown as Product;
    mockProduct2 = {
        name: 'product2',
        productID: "product2ID",
        productState: ProductStateEnum.incomplete,
        getProductState: () => ProductStateEnum.incomplete,
    } as unknown as Product;
    mockOrder = new Order(customerID);
})

describe("adds a new product to the order", () => {
    it("adds a product with name = 'salata', quantity = 10", () => {
        const product = new Product(mockRecipe)
        mockOrder["setExtendedEntries"] = jest.fn()
        expect(mockOrder.addEntry(product, validProductQuantity)).toBe(ENTRY_ADDED);
    })
    it(`throws an Error when attempting to create a product with quantity less than ${MIN_PRODUCT_QUANTITY}`, () => {
        const product = new Product(mockRecipe)
        mockOrder["setExtendedEntries"] = jest.fn()
        expect(mockOrder.addEntry(product, invalidProductQuantity)).toBe(PROVIDED_QUANTITY_IS_INVALID);
    })
})

describe("removes a product from the order based on it's ID", () => {
    it("removes the product with the productID = 'product2ID' from the order", () => {
        mockOrder["entries"].set("product1ID", { product: mockProduct1, quantity: 1 })
        mockOrder["entries"].set("product2ID", { product: mockProduct2, quantity: 3 })
        expect(mockOrder.removeEntry("product2ID")).toBe(ENTRY_REMOVED)
    })
    it("does not find a product with the given ID", () => {
        mockOrder["entries"].set("product1ID", { product: mockProduct1, quantity: 1 })
        mockOrder["entries"].set("product2ID", { product: mockProduct2, quantity: 3 })
        expect(mockOrder.removeEntry("product3ID")).toBe(ENTRY_DOES_NOT_EXIST)
    })
})


