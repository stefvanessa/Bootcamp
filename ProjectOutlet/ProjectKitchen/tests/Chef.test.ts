import { meatStorage, rawStorage } from "../src/initializations/initialization";
import { Chef, NewOrderQueue, Order, Recipe, Product } from "../src/bzl"
import { ALLOWED_RAW_INGREDIET_NAMES, ALLOWED_MEAT_INGREDIET_NAMES } from "../src/config/defaultProducts";
import { IngredientVariations, IngredientState, OrderStatusEnum, ProductStateEnum, ToolVariations, ToolType } from "../src/enums/enums";
import { KitchenTools } from "../src/bzl/KitchenTools";
import { CompletedIngredientType, IngredientType, NewIngredientType } from "../src/types/types";
import { ERROR_TAKING_INGREDIENT } from "../src/errorMessages/storageErrorMessages";
import { NO_ORDER_FOUND } from "../src/infoMessages/chefMessages";
import { INGREDIENTS_DONT_MATCH, ORDER_HAS_EXPIRED, ORDER_IS_ABANDONED, ORDER_IS_NEW, RACIPE_NOT_VALID } from "../src/errorMessages/chefErrorMessages";

let mockOrder1: Order;
let mockOrder2: Order;
let mockOrder3: Order;
let mockOrder4: Order;
let mockOrder5: Order;
let mockRecipe: Recipe;
let ingredient1: NewIngredientType
let ingredient2: NewIngredientType
let ingredient3: NewIngredientType
let chef: Chef
let kitchenTools: KitchenTools

jest.useFakeTimers()

const minOrderValue = 2
const maxOrderValue = 3
let newOrderQueue: NewOrderQueue

beforeEach(() => {
   mockOrder1 = {
        orderID: "order1ID",
        orderStatus: OrderStatusEnum.expired,
        getOrderID: () => "order1ID",
        getOrderNumber: () => "1",
        getOrderStatus: () => OrderStatusEnum.expired,
        setExtendedEntries: () => {}
    } as unknown as Order;
    mockOrder2 = {
        name: 'order2ID',
        orderStatus: OrderStatusEnum.new,
        getOrderID: () => "order2ID",
        getOrderNumber: () => "2",
        getOrderStatus: () => OrderStatusEnum.new,
        setExtendedEntries: () => {}
    } as unknown as Order;
    mockOrder3 = {
        name: 'order3ID',
        orderStatus: OrderStatusEnum.inProgress,
        getOrderID: () => "order3ID",
        getOrderNumber: () => "3",
        getOrderStatus: () => OrderStatusEnum.inProgress,
        setExtendedEntries: () => {},
        setOrderStatus: jest.fn()
    } as unknown as Order;
    mockOrder5 = {
        name: 'order5ID',
        orderStatus: OrderStatusEnum.abandoned,
        getOrderID: () => "order5ID",
        getOrderNumber: () => "5",
        getOrderStatus: () => OrderStatusEnum.abandoned,
        setExtendedEntries: () => {},
        setOrderStatus: jest.fn()
    } as unknown as Order;
    mockOrder4 = null as unknown as Order

    newOrderQueue = new NewOrderQueue();

    ingredient1 = { productID: "productID", name: 'tomatoes'} as unknown as NewIngredientType;
    ingredient2 = { productID: "product2ID", name: 'potatoes'} as unknown as NewIngredientType;
    ingredient3 = { productID: "product3ID", name: 'cucumbers'} as unknown as NewIngredientType;
    mockRecipe = {getIngredientList: () => [ingredient1], getProductName: () => 'product'} as unknown as Recipe,
    chef = new Chef("", "");
    kitchenTools = new KitchenTools()
    kitchenTools["getAvailableTool"] = jest.fn()
})


it("takes all the ingredients from the recipe of a given product and adds the \"new\" state to them", () => {
    const mockRecipe1 = new Recipe("product", [ingredient1])
    const mockProduct = new Product(mockRecipe1)
    chef["takeIngredientsFromRecipe"](mockProduct)
    const expectedIngredient = {...ingredient1, state: IngredientState.new, productID: mockProduct.getProductID()} as unknown as IngredientType
    expect(chef["ingredients"]).toEqual(new Map().set(mockProduct.getProductID(), [expectedIngredient]))  
})

describe("gets the first new order", () => {
    test("if the chef does not have an order and a new order is found, returns the new order", () => {
        newOrderQueue["orders"].push(mockOrder1)
        newOrderQueue["orders"].push(mockOrder2)
        newOrderQueue["count"] = 2
        expect(chef["getNewOrder"](newOrderQueue)).toBe(mockOrder2)
    })
    it("if the chef does has an order and a new order is found, returns the chefs order", () => {
        newOrderQueue["orders"].push(mockOrder1)
        newOrderQueue["orders"].push(mockOrder2)
        newOrderQueue["count"] = 2
        chef["order"] = mockOrder3;
        expect(chef["getNewOrder"](newOrderQueue)).toBe(mockOrder3)
    })
    it("does not find a new order", () => {
        newOrderQueue["orders"].push(mockOrder1)
        newOrderQueue["count"] = 1
        expect(chef["getNewOrder"](newOrderQueue)).toBe(null)
    })
})

describe('gets a product by a state', () => {
	it("returns the first product with state = \"new\" when searching for a \"new\" product", () => {
        const product1 = { getProductState: () => ProductStateEnum.new };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2])
        const mockOrder = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"] = mockOrder
        const result = chef['getProductByState'](ProductStateEnum.new);
        expect(result).toBe(product1);
	});
    it("returns the first product with state = \"in progress\" when searching for a \"in progress\" product", () => {
        const product1 = { getProductState: () => ProductStateEnum.inProgress };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2])
        const mockOrder = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"] = mockOrder
        const result = chef['getProductByState'](ProductStateEnum.inProgress);
        expect(result).toBe(product1);
	});
    it("returns the first product with state = \"incomplete\" when searching for a \"incomplete\" product", () => {
        const product1 = { getProductState: () => ProductStateEnum.incomplete };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2])
        const mockOrder = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"] = mockOrder
        const result = chef['getProductByState'](ProductStateEnum.incomplete);
        expect(result).toBe(product1);
	});
    it("returns the first product with state = \"abandoned\" when searching for a \"abandoned\" product", () => {
        const product1 = { getProductState: () => ProductStateEnum.abandoned };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2])
        const mockOrder = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"] = mockOrder
        const result = chef['getProductByState'](ProductStateEnum.abandoned);
        expect(result).toBe(product1);
	});
    it("returns the first product with state = \"done\" when searching for a \"done\" product", () => {
        const product1 = { getProductState: () => ProductStateEnum.done };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2])
        const mockOrder = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"] = mockOrder
        const result = chef['getProductByState'](ProductStateEnum.done);
        expect(result).toBe(product1);
	});
	it('should return null if no product is found with any given state', () => {
  	    const product1 = { getProductState: () => ProductStateEnum.inProgress };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2])
        const mockOrder = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"] = mockOrder
        const result = chef['getProductByState'](ProductStateEnum.new);
        expect(result).toBe(null);
	});
});

describe('gets an ingredient by a provided state', () => {
    it("returns the first product with state = \"new\" when searching for a \"new\" product", () => {
        const ingredient1 = {  state: IngredientState.new };
        const ingredient2 = {  state: IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients)
        const result = chef['getIngredientByState'](IngredientState.new);
        expect(result).toBe(ingredient1)
	});
    it("returns the first product with state = \"in progress\" when searching for a \"in progress\" product", () => {
        const ingredient1 = {  state: IngredientState.inProgress };
        const ingredient2 = {  state: IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients)
        const result = chef['getIngredientByState'](IngredientState.inProgress);
        expect(result).toBe(ingredient1)
	});
    it("returns the first product with state = \"taken from the storage\" when searching for a \"taken from the storage\" product", () => {
        const ingredient1 = {  state: IngredientState.takenFromTheStorage };
        const ingredient2 = {  state: IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients)
        const result = chef['getIngredientByState'](IngredientState.takenFromTheStorage);
        expect(result).toBe(ingredient1)
	});
    it("returns the first product with state = \"done\" when searching for a \"done\" product", () => {
        const ingredient1 = {  state: IngredientState.done };
        const ingredient2 = {  state: IngredientState.inProgress };
        const ingredients = [ingredient1, ingredient2];
        chef['ingredients'] = new Map().set("productID", ingredients)
        const result = chef['getIngredientByState'](IngredientState.done);
        expect(result).toBe(ingredient1)
	});
    it('should return null if no ingredient is found with the given state', () => {
        const ingredient1 = { state: IngredientState.inProgress };
        const ingredients = [ingredient1];
        chef['ingredients'] = new Map().set("productID", ingredients)
        const result = chef['getIngredientByState'](IngredientState.new);
        expect(result).toBe(null)
	});
});

describe('gets all the ingredients that match the provided ingredient', () => {
	test('given the ingredient \"oil\" that uses the tool \"mixer\" and should become \"mayo\" after using the tools, if there are another ingredients that match the \"mixer" and \"mayo", all those ingredients are returned', () => {
  	const ingredient1 = { productID: "productID", name: 'oil', state: IngredientState.new, tool: ToolVariations.mixer, finalIngredientName: "mayo"} as unknown as IngredientType;
  	const ingredient2 = { productID: "productID", name: 'eggs', state: IngredientState.new, tool: ToolVariations.mixer, finalIngredientName: "mayo"} as unknown as IngredientType
    const ingredient3 = { productID: "productID", name: 'varza', state: IngredientState.new, tool: ToolVariations.slicer, finalIngredientName: "salata de varza"} as unknown as IngredientType
    const ingredients = [ingredient1, ingredient2, ingredient3]
  	chef['ingredients'] = new Map().set("productID", ingredients)
  	const result = chef['getMatchingIngredients'](ingredient1);
  	expect(result).toEqual([ingredient1, ingredient2]);
	});
    test('given the ingredient \"oil\" that uses the tool \"mixer\" and should become \"mayo\" after using the tools, if there are no other ingredients that match the tool or the value of what it should become, returns that ingredient', () => {
  	const ingredient1 = { productID: "productID", name: 'oil', state: IngredientState.new, tool: ToolVariations.mixer, finalIngredientName: "mayo"} as unknown as IngredientType;
    const ingredient3 = { productID: "productID", name: 'varza', state: IngredientState.new, tool: ToolVariations.slicer, finalIngredientName: "salata de varza"} as unknown as IngredientType
    const ingredients = [ingredient1, ingredient3]
  	chef['ingredients'] = new Map().set("productID", ingredients)
  	const result = chef['getMatchingIngredients'](ingredient1);
  	expect(result).toEqual([ingredient1]);
	});
});

describe('verifies if the order is valid or not - an order is valid if it\'s state value is \"new\"', () => {
	it('returns true for new order', () => {
  	const order = { getOrderStatus: () => OrderStatusEnum.new} as unknown as Order;
  	expect(chef['checkIfTheOrderIsNew'](order)).toBe(true);
    })

	it('returns false for other order status', () => {
  	const order = { getOrderStatus: () => OrderStatusEnum.expired } as unknown as Order;
  	expect(chef['checkIfTheOrderIsNew'](order)).toBe(false);
	});
  });

describe('verifies if a product is on progress, based on a provided product ID', () => {
	it('returns true for ID = \"product1ID\" if product1 has ID \"product1ID\" and if it\'s state is \"in progress\"', () => {
        const product1 = { productID: "productID", getProductState: () => ProductStateEnum.inProgress } as unknown as Product;
        chef["getProductByID"] = (productID) => product1
        expect(chef["verifyIfProductIsInProgress"]("productID")).toBe(true)
	});
    it('returns true for ID = \"product1ID\" if product1 has ID \"product1ID\" and if it\'s state is not \"in progress\"', () => {
        const product1 = { productID: "productID", getProductState: () => ProductStateEnum.abandoned } as unknown as Product;
        chef["getProductByID"] = (productID) => product1
        expect(chef["verifyIfProductIsInProgress"]("productID")).toBe(false)
	});
    it('returns true for ID = \"product1ID\" if no product has that ID', () => {
        const product1 = { productID: "productID", getProductState: () => ProductStateEnum.abandoned } as unknown as Product;
        chef["getProductByID"] = (productID) => product1
        expect(chef["verifyIfProductIsInProgress"]("ID")).toBe(false)
	});
});

describe('verifies if the provided order has any \"undone\" or \"unabandoned\" products', () => {
	it('returns true if there is a product that is not done or abandoned', () => {
  	    const product1 = { getProductState: () => ProductStateEnum.new };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("Product1ID", [product1]).set("product2ID", [product2])
        const order = {getExtendedEntries: () => extendedEntries} as unknown as Order
        expect(chef["verifyIfOrderHasUndoneProducts"](order)).toBe(true)
	});
    it('returns false if all products are done or abandoned', () => {
  	    const product1 = { getProductState: () => ProductStateEnum.done };
        const product2 = { getProductState: () => ProductStateEnum.abandoned };
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2])
        const order = {getExtendedEntries: () => extendedEntries} as unknown as Order
        expect(chef["verifyIfOrderHasUndoneProducts"](order)).toBe(false)
	});
  });

describe('gets a product based on an ID', () => {
	test('for ID = \"product1ID\" if product1 has ID \"product1ID\", returns product1', () => {
        const product1 = { productID: "product1ID", getProductID: () => "product1ID" } as unknown as Product;
        const product2 = { productID: "product2ID", getProductID: () => "product2ID" } as unknown as Product;
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2])
        const order = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"]  = order
        expect(chef['getProductByID']("product1ID")).toBe(product1);
	});
    test('for ID = \"product1ID\" if no product has ID \"product1ID\", returns null', () => {
        const product1 = { productID: "product1ID", getProductID: () => "product1ID" } as unknown as Product;
        const product2 = { productID: "product2ID", getProductID: () => "product2ID" } as unknown as Product;
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2])
        const order = {getExtendedEntries: () => extendedEntries} as unknown as Order
        chef["order"]  = order
        expect(chef['getProductByID']("notExistingID")).toBe(null);
	});
    test('for ID = \"product1ID\" if the chef does not have an order, returns null', () => {
        const product1 = { productID: "product1ID", getProductID: () => "product1ID" } as unknown as Product;
        const product2 = { productID: "product2ID", getProductID: () => "product2ID" } as unknown as Product;
        const extendedEntries = new Map().set("product1ID", [product1]).set("product2ID", [product2])
        const order = {getExtendedEntries: () => extendedEntries} as unknown as Order
        ///the chef["order"] is null
        expect(chef['getProductByID']("product1ID")).toBe(null);
	});
});

describe('validates the ingredients from a product\'s recipe', () => {
    it("returns true if the recipe is valid - if the ingredients are allowed. An example of allowed ingredient is: \"egg\" and one that is not allowed is \"bluberries\"", () =>{
        const mockRecipe = {getProductName: () => "fried eggs", getIngredientList: () => [{name: "egg", ingredientNature: IngredientVariations.raw} as unknown as IngredientType]} as unknown as Recipe
        const mockProduct = new Product(mockRecipe)
        expect(chef["validateRecipe"](mockProduct)).toBe(true)
    })
    it("returns true if the recipe is valid - if the ingredients are allowed. An example of allowed ingredient is: \"egg\" and one that is not allowed is \"blueberries\"", () =>{
        const mockRecipe = {getProductName: () => "fried blueberry", getIngredientList: () => [{name: "blueberry", ingredientNature: IngredientVariations.raw} as unknown as IngredientType]} as unknown as Recipe
        const mockProduct = new Product(mockRecipe)
        expect(chef["validateRecipe"](mockProduct)).toBe(false)
    })
})

describe("uses the tool specific to a given list of ingredients on them, and changes the ingredient state based on if the use of the tools was successfull or not", () => {
    const ingredient1 = { name: 'eggs', ingredientNature: IngredientVariations.raw, tool: ToolVariations.mixer, state: IngredientState.new, quantity: 30 } as unknown as IngredientType;
    const ingredient2 = { name: 'oil', ingredientNature: IngredientVariations.raw, tool: ToolVariations.mixer, state: IngredientState.new, quantity: 30 } as unknown as IngredientType;
    const ingredient3 = { name: 'onion', ingredientNature: IngredientVariations.raw, tool: ToolVariations.grill, state: IngredientState.new, quantity: 30 } as unknown as IngredientType;
    
    it("throws if the ingredients don't have the same tool", () => {
        const ingredients = [ingredient1, ingredient2, ingredient3]
        chef["useTool"](ingredients, ingredients[0].tool, kitchenTools).catch((err) => expect(err).toEqual(new Error(INGREDIENTS_DONT_MATCH)))
    })
    it("uses the tools successfully and sets the state of all the ingredient to \"done\"", () => {
        const ingredients = [ingredient1, ingredient2]
        chef["useTool"](ingredients, ingredients[0].tool, kitchenTools).then(() => {
            expect(ingredient1.state).toBe(IngredientState.done)
            expect(ingredient2.state).toBe(IngredientState.done)
        })
        
    })
    it("uses the tools successfully on a part of the ingredients - those successfull ingredients will have their state marked to \"done\", and the rest will be added back in the storage", () => {
        const ingredients = [ingredient1, ingredient2]
        kitchenTools["getAvailableTool"] = jest.fn(() => { throw new Error })
        chef["addCompletedIngredientsInStorage"] = jest.fn()
        chef["useTool"](ingredients, ingredients[0].tool, kitchenTools).catch((err) => expect(err).toStrictEqual(new Error))
    })
    it("throws if the usage of the tools wasn't successfull", () => {})
})

describe("takes an ingredient from the storage", () => {
    rawStorage.takeFromStorage = jest.fn(() => new Promise((res) => res))
    meatStorage.takeFromStorage = jest.fn(() => new Promise((res) => res))
    it("takes the ingredient from the storage if the ingredient is \"eggs\" ( allowed ingredient ) and sets it\'s state to \"taken from the storage\".", async () => {
        const ingredient1 = {name: 'eggs', ingredientNature: IngredientVariations.raw, state: IngredientState.new, quantity: 30} as unknown as IngredientType;
        chef["takeIngredientFromStorage"](ingredient1).then(() => expect(ingredient1.state).toBe(IngredientState.takenFromTheStorage))
    })
    it("throws an error if it does not take the ingredient from the storage if the ingredient is \"blueberry\" ( not allowed ingredient ).", async () => {
        const ingredient1 = {name: 'blueberry', IngredientVariations: IngredientVariations.meat, state: IngredientState.new, quantity: 30} as unknown as IngredientType;
        chef["takeIngredientFromStorage"](ingredient1).catch((err) => expect(err).toEqual(ERROR_TAKING_INGREDIENT))
    })
})

describe("prepares a list of ingredients by taking them from the storage and using the specific tool on them", () => {
    it("throws if it couldn't take the ingredient from the storage", () => {})
    it("the ingredients don't have to be processed by the tools", () => {})
    it("prepares all the ingredients from the list in a blocking tool", () => {
        chef["takeIngredientFromStorage"] = jest.fn(() => new Promise((res) => res))
        const ingredient1 = { productID: "productID", name: 'oil', state: IngredientState.new, tool: ToolVariations.mixer, finalIngredientName: "mayo"} as unknown as IngredientType;
  	    const ingredient2 = { productID: "productID", name: 'eggs', state: IngredientState.new, tool: ToolVariations.mixer, finalIngredientName: "mayo"} as unknown as IngredientType
        const ingredients = [ingredient1, ingredient2]
        kitchenTools.getToolType = jest.fn(ingredient1 => ToolType.blocking)
        chef["useTool"] = jest.fn(async() => {})
        const promise = chef["prepareIngredients"](ingredients, kitchenTools)
        promise.then(() => {
            expect(chef["blocked"]).toBe(false)
        })
        
    })
    it("prepares all the ingredients from the list in a non-blocking tool", () => {})
    it("throws if an error occurred while using the tools", () => {})
})

describe("verifies if all the ingredients from a given ingredient list have their state set to \"done\"", () => {
    it("returns true if all the ingredients have their state set to \"done\"", () => {
        const mockIngredient1 = {...ingredient1, state: IngredientState.done} as IngredientType
        const mockIngredient2 = {...ingredient1, state: IngredientState.done} as IngredientType
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["verifyIfIngredientsAreDone"](ingredients)).toBe(true)
    })
    it("returns false if there is at least one ingredient with other state than \"done\"", () => {
        const mockIngredient1 = {...ingredient1, state: IngredientState.done} as IngredientType
        const mockIngredient2 = {...ingredient1, state: IngredientState.inProgress} as IngredientType
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["verifyIfIngredientsAreDone"](ingredients)).toBe(false)
    })
})

describe("takes a list of ingredients and returs the maximum preparation time between them", () => {
    it("takes \"ingredient1\" with \"preparationTime=2000\" and \"ingredient2\" with \"preparationTime=4000\" and returns 4000", () => {
        const mockIngredient1 = {...ingredient1, preparationTime: 2000} as IngredientType
        const mockIngredient2 = {...ingredient1, preparationTime: 4000} as IngredientType
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["getMaxPreparationTime"](ingredients)).toBe(4000)
    })
})

describe("extracts all the final names from a provided array of ingredients", () => {
    it("takes \"ingredient1\" with \"finalIngredientName=\"sliced tomatoes\"\" and \"ingredient2\" with \"finalIngredientName=\"sliced cucumbers\"\" and returns a list containing \"sliced tomatoes\" and \"sliced cucumbers\"", () => {
        const mockIngredient1 = {...ingredient1, finalIngredientName: "sliced tomatoes", state: IngredientState.done} as IngredientType
        const mockIngredient2 = {...ingredient1, finalIngredientName: "sliced cucumbers", state: IngredientState.done} as IngredientType
        const ingredients = [mockIngredient1, mockIngredient2];
        expect(chef["extractFinalNames"](ingredients)).toEqual(["sliced tomatoes", "sliced cucumbers"])
    })
})

describe("prepares a product by preparing all the ingredients from it", () => {
    const mockUnvalidRecipe = {getProductName: () => "fried blueberry", getIngredientList: () => [{name: "blueberry", ingredientNature: IngredientVariations.raw, tool: ToolVariations.grill, state: IngredientState.new} as unknown as IngredientType]} as unknown as Recipe
    const validIngredient = {name: "tomatoes", ingredientNature: IngredientVariations.raw, tool: ToolVariations.grill} as unknown as IngredientType
    const mockValidRecipe = {getProductName: () => "salad", getIngredientList: () => [validIngredient]} as unknown as Recipe
    it("throws if the recipe of the product does not contain accepted ingredients - an example of an unaccepted ingredient is \"blueberry\"", () => {
        const mockProduct = new Product(mockUnvalidRecipe)
        chef["prepareProduct"](mockProduct, kitchenTools).catch((err) => expect(err).toEqual(new Error(RACIPE_NOT_VALID)))
    })
    it("sets the product to \"done\" if all the ingredients are prepared, and the product can be assambled", async () => {
        const mockProduct = new Product(mockValidRecipe)
        chef["prepareIngredients"] = jest.fn(() => new Promise((res) => res()))
        chef["assambleProduct"] = jest.fn()
        await chef["prepareProduct"](mockProduct, kitchenTools)
        expect(chef["assambleProduct"]).toHaveBeenCalled()
    })
    it("sets the product to \"abandoned\" if the ingredients couldn't be processed", async () => {
        const mockProduct = new Product(mockValidRecipe)
        chef["prepareIngredients"] = jest.fn(async () => {throw new Error})
        chef["assambleProduct"] = jest.fn()
        mockProduct.setProductState = jest.fn().mockImplementationOnce(() => mockProduct["productState"] = ProductStateEnum.inProgress).mockImplementationOnce(() => mockProduct["productState"] = ProductStateEnum.abandoned)
        chef["getIngredientByState"] = jest.fn().mockImplementationOnce(() => { return {...validIngredient, state: IngredientState.new}}).mockReturnValueOnce(() => null);
        await chef["prepareProduct"](mockProduct, kitchenTools)
        expect(mockProduct.getProductState()).toBe(ProductStateEnum.abandoned)
    })
})

describe("assambles an order by changing it's state to \"done\"", () => {
    it("tests if an order's state is changed to done when the order is in progress", () => {
        chef["order"] = mockOrder3;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false)
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]!["orderStatus"] = OrderStatusEnum.done)
        chef["assambleOrder"](chef["order"])
        expect(chef["order"]["orderStatus"]).toBe(OrderStatusEnum.done)
    })
    it("tests if an order's state is not changed to done when the order is new", () => {
        chef["order"] = mockOrder2;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false)
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]!["orderStatus"] = OrderStatusEnum.done)
        expect(() => chef["assambleOrder"](chef["order"]!)).toThrow(ORDER_IS_NEW)
    })
    it("tests if an order's state is not changed to done when the order is expired", () => {
        chef["order"] = mockOrder1;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false)
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]!["orderStatus"] = OrderStatusEnum.done)
        expect(() => chef["assambleOrder"](chef["order"]!)).toThrow(ORDER_HAS_EXPIRED)
    })
    it("tests if an order's state is not changed to done when the order is new", () => {
        chef["order"] = mockOrder5;
        chef["verifyIfOrderHasUndoneProducts"] = jest.fn(() => false)
        chef["order"]["setOrderStatus"] = jest.fn(() => chef["order"]!["orderStatus"] = OrderStatusEnum.done)
        expect(() => chef["assambleOrder"](chef["order"]!)).toThrow(ORDER_IS_ABANDONED)
    })
})