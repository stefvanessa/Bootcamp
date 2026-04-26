import { IngredientVariations, ToolVariations } from "../enums/enums"
import {  NewIngredientType } from "../types/types"

export const ALLOWED_INGREDIET_NAMES: string[] = 
[
    "tomatoes",
    "cucumber",
    "avocado",
    "onion",
    "potatoes",
    "mushroom",
    "garlic",
    "cabbage",
    "egg",
    "oil",
    "bun",
    "bread",
    "pasta",
    "patty",
    "chicken",
    "beef",
    "pork",
    "fish",
]

export const ALLOWED_RAW_INGREDIET_NAMES: string[] = 
[
    "tomatoes",
    "cucumber",
    "avocado",
    "onion",
    "potatoes",
    "mushroom",
    "garlic",
    "cabbage",
    "egg",
    "cheese",
    "oil",
    "corn",
    "peas",
    "bun",
    "bread",
    "pasta",
]

export const ALLOWED_MEAT_INGREDIET_NAMES: string[] = 
[
    "patty",
    "chicken",
    "beef",
    "pork",
    "fish",
]

export const DEFAULT_RECIPES: {productName: string, ingredientList: NewIngredientType[]}[] = [
    {
        productName: "salad",
        ingredientList: 
        [
                {
                    productID: "",
                    ingredientID: "",
                    name: "cucumber",
                    tool: ToolVariations.slicer,
                    quantity: 200,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 2000,
                    finalIngredientName: "sliced cucumbers",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "tomatoes",
                    tool: ToolVariations.slicer,
                    quantity: 300,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 3000,
                    finalIngredientName: "sliced tomatoes",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "oil",
                    tool: ToolVariations.none,
                    quantity: 300,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 0,
                    finalIngredientName: "salad",
                },
        ]
    },
    {
        productName: "burger",
        ingredientList: 
        [
                {
                    productID: "",
                    ingredientID: "",
                    name: "patty",
                    tool: ToolVariations.grill,
                    quantity: 200,
                    ingredientNature: IngredientVariations.meat,
                    preparationTime: 7000,
                    finalIngredientName: "grilled patty",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "bun",
                    tool: ToolVariations.grill,
                    quantity: 100,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 4000,
                    finalIngredientName: "grilled bun",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "oil",
                    tool: ToolVariations.mixer,
                    quantity: 500,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 2000,
                    finalIngredientName: "mayo",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "egg",
                    tool: ToolVariations.mixer,
                    quantity: 100,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 3000,
                    finalIngredientName: "mayo",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "tomatoes",
                    tool: ToolVariations.slicer,
                    quantity: 300,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 3000,
                    finalIngredientName: "sliced tomatoes",
                },
        ]
    },
    {
        productName: "grilled chicken",
        ingredientList: 
        [
                {
                    productID: "",
                    ingredientID: "",
                    name: "chicken",
                    tool: ToolVariations.grill,
                    quantity: 300,
                    ingredientNature: IngredientVariations.meat,
                    preparationTime: 6000,
                    finalIngredientName: "grilled chicken",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "potatoes",
                    tool: ToolVariations.stove,
                    quantity: 200,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 5000,
                    finalIngredientName: "backed veggies",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "corn",
                    tool: ToolVariations.stove,
                    quantity: 100,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 5000,
                    finalIngredientName: "backed veggies",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "peas",
                    tool: ToolVariations.stove,
                    quantity: 100,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 5000,
                    finalIngredientName: "backed veggies",
                },
        ]
    },
    {
        productName: "chicken sandwich",
        ingredientList: 
        [
                {
                    productID: "",
                    ingredientID: "",
                    name: "chicken",
                    tool: ToolVariations.grill,
                    quantity: 300,
                    ingredientNature: IngredientVariations.meat,
                    preparationTime: 5000,
                    finalIngredientName: "grilled chicken",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "bread",
                    tool: ToolVariations.none,
                    quantity: 300,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 0,
                    finalIngredientName: "chicken sandwich",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "tomatoes",
                    tool: ToolVariations.slicer,
                    quantity: 200,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 2000,
                    finalIngredientName: "sliced tomatoes",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "cheese",
                    tool: ToolVariations.slicer,
                    quantity: 100,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 2000,
                    finalIngredientName: "sliced cheese",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "egg",
                    tool: ToolVariations.mixer,
                    quantity: 100,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 3000,
                    finalIngredientName: "mayo",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "oil",
                    tool: ToolVariations.mixer,
                    quantity: 100,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 3000,
                    finalIngredientName: "mayo",
                },
        ]
    },
    {
        productName: "steak with baked potatoes",
        ingredientList: 
        [
                {
                    productID: "",
                    ingredientID: "",
                    name: "beef",
                    tool: ToolVariations.grill,
                    quantity: 500,
                    ingredientNature: IngredientVariations.meat,
                    preparationTime: 6000,
                    finalIngredientName: "steak",
                },
                {
                    productID: "",
                    ingredientID: "",
                    name: "potatoes",
                    tool: ToolVariations.stove,
                    quantity: 300,
                    ingredientNature: IngredientVariations.raw,
                    preparationTime: 3000,
                    finalIngredientName: "baked potatoes",
                },
        ]
    },
]
