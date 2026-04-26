import { v4 as uuidv4 } from 'uuid';
import { Recipe } from './Recipe';
import { ProductStateEnum } from "../enums/enums";

export class Product{
    private productID: string;
    private name: string;
    private recipe: Recipe;
    private productState: ProductStateEnum;

    constructor(recipe: Recipe){
        this.productID = uuidv4()
        this.productState = ProductStateEnum.new;
        this.name = recipe.getProductName()
        this.recipe = recipe;
    }

    /**
     * Creates a new Product instance based on the this product
     * @returns {Product} The created product that matches all the member of the this product, except the id
     */
    createProduct(): Product{
        const newRecipe = new Recipe(this.recipe.getProductName(), this.recipe.getIngredientList())
        const newProduct = new Product(newRecipe);
        newProduct.setProductState(this.productState)
        return newProduct
    }

    /**
     * @returns {Recipe} The recipe of the product
     */
    getRecipe(): Recipe{
        return this.recipe;
    }

    /**
    * @returns The name of the product
    */
    getName(): string{
        return this.name;
    }

    /**
    * @returns The ID of the product
    */
    getProductID(): string{
        return this.productID;
    }

    /**
    * @returns The state of the product
    */
    getProductState(): ProductStateEnum{
        return this.productState
    }

    /**
     * Changes the state of the product with the provided state
     * @param productState The new state for the product
     * @returns {void}
     */
    setProductState(productState: ProductStateEnum): void{
        this.productState = productState;
    }
}