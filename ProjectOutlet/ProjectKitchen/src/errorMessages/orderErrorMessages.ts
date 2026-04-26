import { MIN_PRODUCT_ENTRIES, MAX_PRODUCT_ENTRIES } from "../config/defaultOrderConfig";
import { MAX_PRODUCT_QUANTITY, MIN_PRODUCT_QUANTITY } from "../config/defaultProductConfig";

export const INVALID_CONFIGURATED_MIN_CAPACITY = "The configurated minimum capacity cannot be smaller than 0";
export const INVALID_CONFIGURATED_MAX_CAPACITY = "The configurated maximum capacity cannot be smaller or equal to 0";
export const INVALID_MIN_CAPACITY = `The minimum capacity cannot be smaller than ${MIN_PRODUCT_ENTRIES}`;
export const INVALID_MAX_CAPACITY = `The maximum capacity cannot be smaller than ${MIN_PRODUCT_ENTRIES} or bigger than ${MAX_PRODUCT_ENTRIES}`;
export const MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM = "The maximum capacity cannot be smaller than the minimum capacity";

export const INVALID_CONFIGURATED_MIN_PRODUCT_QUANTITY = "The configurated minimum quantity for a product cannot be smaller than 0";
export const INVALID_CONFIGURATED_MAX_PRODUCT_QUANTITY = "The configurated maximum quantity for a product cannot be smaller or equal to 0";
export const INVALID_QUANTITIES = `The maximum quantity for a product cannot be smaller than ${MIN_PRODUCT_QUANTITY} or bigger than ${MAX_PRODUCT_QUANTITY}`;