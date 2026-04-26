import { MIN_CHEFS_NUMBER, MAX_CHEFS_NUMBER } from "../config/defaultChefPoolConfig";

export const INVALID_CONFIGURATED_MIN_CAPACITY = "The configurated minimum capacity cannot be smaller than 0";
export const INVALID_CONFIGURATED_MAX_CAPACITY = "The configurated maximum capacity cannot be smaller or equal to 0";
export const INVALID_MIN_CAPACITY = `The minimum capacity cannot be smaller than ${MIN_CHEFS_NUMBER}`;
export const INVALID_MAX_CAPACITY = `The maximum capacity cannot be smaller than ${MIN_CHEFS_NUMBER} or bigger than ${MAX_CHEFS_NUMBER}`;
export const MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM = "The maximum capacity cannot be smaller than the minimum capacity";