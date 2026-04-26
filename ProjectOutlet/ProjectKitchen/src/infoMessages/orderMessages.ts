import {MAX_PRODUCT_QUANTITY, MIN_PRODUCT_QUANTITY} from "../config/defaultProductConfig";

export const ENTRY_REMOVED = "Entry was removed succesfully from the order";
export const ENTRY_ADDED = "The product has been added to the order";
export const ENTRY_DOES_NOT_EXIST = "The entry you want to remove does not exist";
export const ORDER_IS_UNDEFINED = "The order is undefined";
export const PROVIDED_QUANTITY_IS_INVALID = `The quantity should be bigger than or equal to ${MIN_PRODUCT_QUANTITY} and smaller than or equal to ${MAX_PRODUCT_QUANTITY}`;
export const MAX_PRODUCT_CAPACITY_WAS_REACHED = "The new entry cannot be added because the maximum product capacity was reached"
export const MIN_PRODUCT_CAPACITY_WAS_REACHED = "The new entry cannot be added because the minimum product capacity was reached"
