import { Product, Recipe } from "../src/bzl";
import { ProductStateEnum } from "../src/enums/enums";
import { CompletedIngredientType } from "../src/types/types";

let mockProduct: Product;
let mockRecipe: Recipe;

beforeEach(() => {
    const ingredient1 = { productID: "productID", ingredientID: "", name: 'rosii', finalIngredientName: "sos de rosii"} as unknown as CompletedIngredientType;
    mockRecipe = {getIngredientList: () => [ingredient1], getProductName: () => 'product'} as unknown as Recipe,
    mockProduct = {
        productID: "productID",
        productState: ProductStateEnum.new,
        name: "product",
        recipe: mockRecipe,

    } as unknown as Product;
})

it("creates a new product", () => {
    const product = new Product(mockRecipe);
     const expected = {
      productID: expect.any(String),
      name: product.getName(),
      productState: product.getProductState(),
      recipe: expect.any(Recipe),
    };
    expect(product.createProduct()).toMatchObject(expected)
})
