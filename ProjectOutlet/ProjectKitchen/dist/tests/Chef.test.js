"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const initialization_1 = require("../src/initializations/initialization");
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const KitchenTools_1 = require("../src/bzl/KitchenTools");
const storageErrorMessages_1 = require("../src/errorMessages/storageErrorMessages");
const chefErrorMessages_1 = require("../src/errorMessages/chefErrorMessages");
let mockOrder1;
let mockOrder2;
let mockOrder3;
let mockOrder4;
let mockOrder5;
let mockRecipe;
let ingredient1;
let ingredient2;
let ingredient3;
let chef;
let kitchenTools;
jest.useFakeTimers();
const minOrderValue = 2;
const maxOrderValue = 3;
let newOrderQueue;
beforeEach(() => {
    mockOrder1 = {
        orderID: "order1ID",
        orderStatus: enums_1.OrderStatusEnum.expired,
        getOrderID: () => "order1ID",
        getOrderNumber: () => "1",
        getOrderStatus: () => enums_1.OrderStatusEnum.expired,
        setExtendedEntries: () => { }
    };
    mockOrder2 = {
        name: 'order2ID',
        orderStatus: enums_1.OrderStatusEnum.new,
        getOrderID: () => "order2ID",
        getOrderNumber: () => "2",
        getOrderStatus: () => enums_1.OrderStatusEnum.new,
        setExtendedEntries: () => { }
    };
    mockOrder3 = {
        name: 'order3ID',
        orderStatus: enums_1.OrderStatusEnum.inProgress,
        getOrderID: () => "order3ID",
        getOrderNumber: () => "3",
        getOrderStatus: () => enums_1.OrderStatusEnum.inProgress,
        setExtendedEntries: () => { },
        setOrderStatus: jest.fn()
    };
    mockOrder5 = {
        name: 'order5ID',
        orderStatus: enums_1.OrderStatusEnum.abandoned,
        getOrderID: () => "order5ID",
        getOrderNumber: () => "5",
        getOrderStatus: () => enums_1.OrderStatusEnum.abandoned,
        setExtendedEntries: () => { },
        setOrderStatus: jest.fn()
    };
    mockOrder4 = null;
    newOrderQueue = new bzl_1.NewOrderQueue();
    ingredient1 = { productID: "productID", name: 'tomatoes' };
    ingredient2 = { productID: "product2ID", name: 'potatoes' };
    ingredient3 = { productID: "product3ID", name: 'cucumbers' };
    mockRecipe = { getIngredientList: () => [ingredient1], getProductName: () => 'product' },
        chef = new bzl_1.Chef("", "");
    kitchenTools = new KitchenTools_1.KitchenTools();
    kitchenTools["getAvailableTool"] = jest.fn();
});
it("takes all the ingredients from the recipe of a given product and adds the \"new\" state to them", () => {
    const mockRecipe1 = new bzl_1.Recipe("product", [ingredient1]);
    const mockProduct = new bzl_1.Product(mockRecipe1);
    chef["takeIngredientsFromRecipe"](mockProduct);
    const expectedIngredient = { ...ingredient1, state: enums_1.IngredientState.new, productID: mockProduct.getProductID() };
    expect(chef["ingredients"]).toEqual(new Map().set(mockProduct.getProductID(), [expectedIngredient]));
});
describe("gets the first new order", () => {
    test("if the chef does not have an order and a new order is found, returns the new order", () => {
        newOrderQueue["orders"].push(mockOrder1);
        newOrderQueue["orders"].push(mockOrder2);
        newOrderQueue["count"] = 2;
        expect(chef["getNewOrder"](newOrderQueue)).toBe(mockOrder2);
    });
    it("if the chef does has an order and a new order is found, returns the chefs order", () => {
        newOrderQueue["orders"].push(mockOrder1);
        newOrderQueue["orders"].push(mockOrder2);
        newOrderQueue["count"] = 2;
        chef["order"] = mockOrder3;
        expect(chef["getNewOrder"](newOrderQueue)).toBe(mockOrder3);
    });
    it("does not find a new order", () => {
        newOrderQueue["orders"].push(mockOrder1);
        newOrderQueue["count"] = 1;
        expect(chef["getNewOrder"](newOrderQueue)).toBe(null);
    });
});
describe('gets a product by a state', () => {
    it("returns the first product with state = \"new\" when searching for a \"new\" product", () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.new };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2]);
        const mockOrder = { getExtendedEntries: () => extendedEntries };
        chef["order"] = mockOrder;
        const result = chef['getProductByState'](enums_1.ProductStateEnum.new);
        expect(result).toBe(product1);
    });
    it("returns the first product with state = \"in progress\" when searching for a \"in progress\" product", () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.inProgress };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2]);
        const mockOrder = { getExtendedEntries: () => extendedEntries };
        chef["order"] = mockOrder;
        const result = chef['getProductByState'](enums_1.ProductStateEnum.inProgress);
        expect(result).toBe(product1);
    });
    it("returns the first product with state = \"incomplete\" when searching for a \"incomplete\" product", () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.incomplete };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2]);
        const mockOrder = { getExtendedEntries: () => extendedEntries };
        chef["order"] = mockOrder;
        const result = chef['getProductByState'](enums_1.ProductStateEnum.incomplete);
        expect(result).toBe(product1);
    });
    it("returns the first product with state = \"abandoned\" when searching for a \"abandoned\" product", () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2]);
        const mockOrder = { getExtendedEntries: () => extendedEntries };
        chef["order"] = mockOrder;
        const result = chef['getProductByState'](enums_1.ProductStateEnum.abandoned);
        expect(result).toBe(product1);
    });
    it("returns the first product with state = \"done\" when searching for a \"done\" product", () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.done };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2]);
        const mockOrder = { getExtendedEntries: () => extendedEntries };
        chef["order"] = mockOrder;
        const result = chef['getProductByState'](enums_1.ProductStateEnum.done);
        expect(result).toBe(product1);
    });
    it('should return null if no product is found with any given state', () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.inProgress };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2]);
        const mockOrder = { getExtendedEntries: () => extendedEntries };
        chef["order"] = mockOrder;
        const result = chef['getProductByState'](enums_1.ProductStateEnum.new);
        expect(result).toBe(null);
    });
});
describe('gets an ingredient by a provided state', () => {
    it("returns the first product with state = \"new\" when searching for a \"new\" product", () => {
        const ingredient1 = { state: enums_1.IngredientState.new };
        const ingredient2 = { state: enums_1.IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients);
        const result = chef['getIngredientByState'](enums_1.IngredientState.new);
        expect(result).toBe(ingredient1);
    });
    it("returns the first product with state = \"in progress\" when searching for a \"in progress\" product", () => {
        const ingredient1 = { state: enums_1.IngredientState.inProgress };
        const ingredient2 = { state: enums_1.IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients);
        const result = chef['getIngredientByState'](enums_1.IngredientState.inProgress);
        expect(result).toBe(ingredient1);
    });
    it("returns the first product with state = \"taken from the storage\" when searching for a \"taken from the storage\" product", () => {
        const ingredient1 = { state: enums_1.IngredientState.takenFromTheStorage };
        const ingredient2 = { state: enums_1.IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients);
        const result = chef['getIngredientByState'](enums_1.IngredientState.takenFromTheStorage);
        expect(result).toBe(ingredient1);
    });
    it("returns the first product with state = \"done\" when searching for a \"done\" product", () => {
        const ingredient1 = { state: enums_1.IngredientState.done };
        const ingredient2 = { state: enums_1.IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients);
        const result = chef['getIngredientByState'](enums_1.IngredientState.done);
        expect(result).toBe(ingredient1);
    });
    it('should return null if no ingredient is found with the given state', () => {
        const ingredient1 = { state: enums_1.IngredientState.inProgress };
        const ingredients = [ingredient1];
        chef['ingredients'] = new Map().set("productID", ingredients);
        const result = chef['getIngredientByState'](enums_1.IngredientState.new);
        expect(result).toBe(null);
    });
});
describe('gets all the ingredients that match the provided ingredient', () => {
    test('given the ingredient \"oil\" that uses the tool \"mixer\" and should become \"mayo\" after using the tools, if there are another ingredients that match the \"mixer" and \"mayo", all those ingredients are returned', () => {
        const ingredient1 = { productID: "productID", name: 'oil', state: enums_1.IngredientState.new, tool: enums_1.ToolVariations.mixer, finalIngredientName: "mayo" };
        const ingredient2 = { productID: "productID", name: 'eggs', state: enums_1.IngredientState.new, tool: enums_1.ToolVariations.mixer, finalIngredientName: "mayo" };
        const ingredient3 = { productID: "productID", name: 'varza', state: enums_1.IngredientState.new, tool: enums_1.ToolVariations.slicer, finalIngredientName: "salata de varza" };
        const ingredients = [ingredient1, ingredient2, ingredient3];
        chef['ingredients'] = new Map().set("productID", ingredients);
        const result = chef['getMatchingIngredients'](ingredient1);
        expect(result).toEqual([ingredient1, ingredient2]);
    });
    test('given the ingredient \"oil\" that uses the tool \"mixer\" and should become \"mayo\" after using the tools, if there are no other ingredients that match the tool or the value of what it should become, returns that ingredient', () => {
        const ingredient1 = { productID: "productID", name: 'oil', state: enums_1.IngredientState.new, tool: enums_1.ToolVariations.mixer, finalIngredientName: "mayo" };
        const ingredient3 = { productID: "productID", name: 'varza', state: enums_1.IngredientState.new, tool: enums_1.ToolVariations.slicer, finalIngredientName: "salata de varza" };
        const ingredients = [ingredient1, ingredient3];
        chef['ingredients'] = new Map().set("productID", ingredients);
        const result = chef['getMatchingIngredients'](ingredient1);
        expect(result).toEqual([ingredient1]);
    });
});
describe('verifies if the order is valid or not - an order is valid if it\'s state value is \"new\"', () => {
    it('returns true for new order', () => {
        const order = { getOrderStatus: () => enums_1.OrderStatusEnum.new };
        expect(chef['checkIfTheOrderIsNew'](order)).toBe(true);
    });
    it('returns false for other order status', () => {
        const order = { getOrderStatus: () => enums_1.OrderStatusEnum.expired };
        expect(chef['checkIfTheOrderIsNew'](order)).toBe(false);
    });
});
describe('verifies if a product is on progress, based on a provided product ID', () => {
    it('returns true for ID = \"product1ID\" if product1 has ID \"product1ID\" and if it\'s state is \"in progress\"', () => {
        const product1 = { productID: "productID", getProductState: () => enums_1.ProductStateEnum.inProgress };
        chef["getProductByID"] = (productID) => product1;
        expect(chef["verifyIfProductIsInProgress"]("productID")).toBe(true);
    });
    it('returns true for ID = \"product1ID\" if product1 has ID \"product1ID\" and if it\'s state is not \"in progress\"', () => {
        const product1 = { productID: "productID", getProductState: () => enums_1.ProductStateEnum.abandoned };
        chef["getProductByID"] = (productID) => product1;
        expect(chef["verifyIfProductIsInProgress"]("productID")).toBe(false);
    });
    it('returns true for ID = \"product1ID\" if no product has that ID', () => {
        const product1 = { productID: "productID", getProductState: () => enums_1.ProductStateEnum.abandoned };
        chef["getProductByID"] = (productID) => product1;
        expect(chef["verifyIfProductIsInProgress"]("ID")).toBe(false);
    });
});
describe('verifies if the provided order has any \"undone\" or \"unabandoned\" products', () => {
    it('returns true if there is a product that is not done or abandoned', () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.new };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2]);
        const order = { getExtendedEntries: () => extendedEntries };
        expect(chef["verifyIfOrderHasUndoneProducts"](order)).toBe(true);
    });
    it('returns false if all products are done or abandoned', () => {
        const product1 = { getProductState: () => enums_1.ProductStateEnum.done };
        const product2 = { getProductState: () => enums_1.ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2]);
        const order = { getExtendedEntries: () => extendedEntries };
        expect(chef["verifyIfOrderHasUndoneProducts"](order)).toBe(false);
    });
});
describe('gets a product based on an ID', () => {
    test('for ID = \"product1ID\" if product1 has ID \"product1ID\", returns product1', () => {
        const product1 = { productID: "product1ID", getProductID: () => "product1ID" };
        const product2 = { productID: "product2ID", getProductID: () => "product2ID" };
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2]);
        const order = { getExtendedEntries: () => extendedEntries };
        chef["order"] = order;
        expect(chef['getProductByID']("product1ID")).toBe(product1);
    });
    test('for ID = \"product1ID\" if no product has ID \"product1ID\", returns null', () => {
        const product1 = { productID: "product1ID", getProductID: () => "product1ID" };
        const product2 = { productID: "product2ID", getProductID: () => "product2ID" };
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2]);
        const order = { getExtendedEntries: () => extendedEntries };
        chef["order"] = order;
        expect(chef['getProductByID']("notExistingID")).toBe(null);
    });
    test('for ID = \"product1ID\" if the chef does not have an order, returns null', () => {
        const product1 = { productID: "product1ID", getProductID: () => "product1ID" };
        const product2 = { productID: "product2ID", getProductID: () => "product2ID" };
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2]);
        const order = { getExtendedEntries: () => extendedEntries };
        ///the chef["order"] is null
        expect(chef['getProductByID']("product1ID")).toBe(null);
    });
});
describe('validates the ingredients from a product\'s recipe', () => {
    it("returns true if the recipe is valid - if the ingredients are allowed. An example of allowed ingredient is: \"egg\" and one that is not allowed is \"bluberries\"", () => {
        const mockRecipe = { getProductName: () => "fried eggs", getIngredientList: () => [{ name: "egg", ingredientNature: enums_1.IngredientVariations.raw }] };
        const mockProduct = new bzl_1.Product(mockRecipe);
        expect(chef["validateRecipe"](mockProduct)).toBe(true);
    });
    it("returns true if the recipe is valid - if the ingredients are allowed. An example of allowed ingredient is: \"egg\" and one that is not allowed is \"blueberries\"", () => {
        const mockRecipe = { getProductName: () => "fried blueberry", getIngredientList: () => [{ name: "blueberry", ingredientNature: enums_1.IngredientVariations.raw }] };
        const mockProduct = new bzl_1.Product(mockRecipe);
        expect(chef["validateRecipe"](mockProduct)).toBe(false);
    });
});
describe("uses the tool specific to a given list of ingredients on them, and changes the ingredient state based on if the use of the tools was successfull or not", () => {
    const ingredient1 = { name: 'eggs', ingredientNature: enums_1.IngredientVariations.raw, tool: enums_1.ToolVariations.mixer, state: enums_1.IngredientState.new, quantity: 30 };
    const ingredient2 = { name: 'oil', ingredientNature: enums_1.IngredientVariations.raw, tool: enums_1.ToolVariations.mixer, state: enums_1.IngredientState.new, quantity: 30 };
    const ingredient3 = { name: 'onion', ingredientNature: enums_1.IngredientVariations.raw, tool: enums_1.ToolVariations.grill, state: enums_1.IngredientState.new, quantity: 30 };
    it("throws if the ingredients don't have the same tool", () => {
        const ingredients = [ingredient1, ingredient2, ingredient3];
        chef["useTool"](ingredients, ingredients[0].tool, kitchenTools).catch((err) => expect(err).toEqual(new Error(chefErrorMessages_1.INGREDIENTS_DONT_MATCH)));
    });
    it("uses the tools successfully and sets the state of all the ingredient to \"done\"", () => {
        const ingredients = [ingredient1, ingredient2];
        chef["useTool"](ingredients, ingredients[0].tool, kitchenTools).then(() => {
            expect(ingredient1.state).toBe(enums_1.IngredientState.done);
            expect(ingredient2.state).toBe(enums_1.IngredientState.done);
        });
    });
    it("uses the tools successfully on a part of the ingredients - those successfull ingredients will have their state marked to \"done\", and the rest will be added back in the storage", () => {
        const ingredients = [ingredient1, ingredient2];
        kitchenTools["getAvailableTool"] = jest.fn(() => { throw new Error; });
        chef["addCompletedIngredientsInStorage"] = jest.fn();
        chef["useTool"](ingredients, ingredients[0].tool, kitchenTools).catch((err) => expect(err).toStrictEqual(new Error));
    });
    it("throws if the usage of the tools wasn't successfull", () => { });
});
describe("takes an ingredient from the storage", () => {
    initialization_1.rawStorage.takeFromStorage = jest.fn(() => new Promise((res) => res));
    initialization_1.meatStorage.takeFromStorage = jest.fn(() => new Promise((res) => res));
    it("takes the ingredient from the storage if the ingredient is \"eggs\" ( allowed ingredient ) and sets it\'s state to \"taken from the storage\".", async () => {
        const ingredient1 = { name: 'eggs', ingredientNature: enums_1.IngredientVariations.raw, state: enums_1.IngredientState.new, quantity: 30 };
        chef["takeIngredientFromStorage"](ingredient1).then(() => expect(ingredient1.state).toBe(enums_1.IngredientState.takenFromTheStorage));
    });
    it("throws an error if it does not take the ingredient from the storage if the ingredient is \"blueberry\" ( not allowed ingredient ).", async () => {
        const ingredient1 = { name: 'blueberry', IngredientVariations: enums_1.IngredientVariations.meat, state: enums_1.IngredientState.new, quantity: 30 };
        chef["takeIngredientFromStorage"](ingredient1).catch((err) => expect(err).toEqual(storageErrorMessages_1.ERROR_TAKING_INGREDIENT));
    });
});
describe("prepares a list of ingredients by taking them from the storage and using the specific tool on them", () => {
    it("throws if it couldn't take the ingredient from the storage", () => { });
    it("the ingredients don't have to be processed by the tools", () => { });
    it("prepares all the ingredients from the list in a blocking tool", () => {
        chef["takeIngredientFromStorage"] = jest.fn(() => new Promise((res) => res));
        const ingredient1 = { productID: "productID", name: 'oil', state: enums_1.IngredientState.new, tool: enums_1.ToolVariations.mixer, finalIngredientName: "mayo" };
        const ingredient2 = { productID: "productID", name: 'eggs', state: enums_1.IngredientState.new, tool: enums_1.ToolVariations.mixer, finalIngredientName: "mayo" };
        const ingredients = [ingredient1, ingredient2];
        kitchenTools.getToolType = jest.fn(ingredient1 => enums_1.ToolType.blocking);
        chef["useTool"] = jest.fn(async () => { });
        const promise = chef["prepareIngredients"](ingredients, kitchenTools);
        promise.then(() => {
            expect(chef["blocked"]).toBe(false);
        });
    });
    it("prepares all the ingredients from the list in a non-blocking tool", () => { });
    it("throws if an error occurred while using the tools", () => { });
});
describe("verifies if all the ingredients from a given ingredient list have their state set to \"done\"", () => {
    it("returns true if all the ingredients have their state set to \"done\"", () => {
        const mockIngredient1 = { ...ingredient1, state: enums_1.IngredientState.done };
        const mockIngredient2 = { ...ingredient1, state: enums_1.IngredientState.done };
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["verifyIfIngredientsAreDone"](ingredients)).toBe(true);
    });
    it("returns false if there is at least one ingredient with other state than \"done\"", () => {
        const mockIngredient1 = { ...ingredient1, state: enums_1.IngredientState.done };
        const mockIngredient2 = { ...ingredient1, state: enums_1.IngredientState.inProgress };
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["verifyIfIngredientsAreDone"](ingredients)).toBe(false);
    });
});
describe("takes a list of ingredients and returs the maximum preparation time between them", () => {
    it("takes \"ingredient1\" with \"preparationTime=2000\" and \"ingredient2\" with \"preparationTime=4000\" and returns 4000", () => {
        const mockIngredient1 = { ...ingredient1, preparationTime: 2000 };
        const mockIngredient2 = { ...ingredient1, preparationTime: 4000 };
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["getMaxPreparationTime"](ingredients)).toBe(4000);
    });
});
describe("extracts all the final names from a provided array of ingredients", () => {
    it("takes \"ingredient1\" with \"finalIngredientName=\"sliced tomatoes\"\" and \"ingredient2\" with \"finalIngredientName=\"sliced cucumbers\"\" and returns a list containing \"sliced tomatoes\" and \"sliced cucumbers\"", () => {
        const mockIngredient1 = { ...ingredient1, finalIngredientName: "sliced tomatoes", state: enums_1.IngredientState.done };
        const mockIngredient2 = { ...ingredient1, finalIngredientName: "sliced cucumbers", state: enums_1.IngredientState.done };
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["extractFinalNames"](ingredients)).toEqual(["sliced tomatoes", "sliced cucumbers"]);
    });
});
describe("prepares a product by preparing all the ingredients from it", () => {
    const mockUnvalidRecipe = { getProductName: () => "fried blueberry", getIngredientList: () => [{ name: "blueberry", ingredientNature: enums_1.IngredientVariations.raw, tool: enums_1.ToolVariations.grill, state: enums_1.IngredientState.new }] };
    const validIngredient = { name: "tomatoes", ingredientNature: enums_1.IngredientVariations.raw, tool: enums_1.ToolVariations.grill };
    const mockValidRecipe = { getProductName: () => "salad", getIngredientList: () => [validIngredient] };
    it("throws if the recipe of the product does not contain accepted ingredients - an example of an unaccepted ingredient is \"blueberry\"", () => {
        const mockProduct = new bzl_1.Product(mockUnvalidRecipe);
        chef["prepareProduct"](mockProduct, kitchenTools).catch((err) => expect(err).toEqual(new Error(chefErrorMessages_1.RACIPE_NOT_VALID)));
    });
    it("sets the product to \"done\" if all the ingredients are prepared, and the product can be assambled", async () => {
        const mockProduct = new bzl_1.Product(mockValidRecipe);
        chef["prepareIngredients"] = jest.fn(() => new Promise((res) => res()));
        chef["assambleProduct"] = jest.fn();
        await chef["prepareProduct"](mockProduct, kitchenTools);
        expect(chef["assambleProduct"]).toHaveBeenCalled();
    });
    it("sets the product to \"abandoned\" if the ingredients couldn't be processed", async () => {
        const mockProduct = new bzl_1.Product(mockValidRecipe);
        chef["prepareIngredients"] = jest.fn(async () => { throw new Error; });
        chef["assambleProduct"] = jest.fn();
        mockProduct.setProductState = jest.fn().mockImplementationOnce(() => mockProduct["productState"] = enums_1.ProductStateEnum.inProgress).mockImplementationOnce(() => mockProduct["productState"] = enums_1.ProductStateEnum.abandoned);
        chef["getIngredientByState"] = jest.fn().mockImplementationOnce(() => { return { ...validIngredient, state: enums_1.IngredientState.new }; }).mockReturnValueOnce(() => null);
        await chef["prepareProduct"](mockProduct, kitchenTools);
        expect(mockProduct.getProductState()).toBe(enums_1.ProductStateEnum.abandoned);
    });
});
describe("assambles an order by changing it's state to \"done\"", () => {
    it("tests if an order's state is changed to done when the order is in progress", () => {
        chef["order"] = mockOrder3;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false);
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]["orderStatus"] = enums_1.OrderStatusEnum.done);
        chef["assambleOrder"](chef["order"]);
        expect(chef["order"]["orderStatus"]).toBe(enums_1.OrderStatusEnum.done);
    });
    it("tests if an order's state is not changed to done when the order is new", () => {
        chef["order"] = mockOrder2;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false);
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]["orderStatus"] = enums_1.OrderStatusEnum.done);
        expect(() => chef["assambleOrder"](chef["order"])).toThrow(chefErrorMessages_1.ORDER_IS_NEW);
    });
    it("tests if an order's state is not changed to done when the order is expired", () => {
        chef["order"] = mockOrder1;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false);
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]["orderStatus"] = enums_1.OrderStatusEnum.done);
        expect(() => chef["assambleOrder"](chef["order"])).toThrow(chefErrorMessages_1.ORDER_HAS_EXPIRED);
    });
    it("tests if an order's state is not changed to done when the order is new", () => {
        chef["order"] = mockOrder5;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false);
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]["orderStatus"] = enums_1.OrderStatusEnum.done);
        expect(() => chef["assambleOrder"](chef["order"])).toThrow(chefErrorMessages_1.ORDER_IS_ABANDONED);
    });
});
