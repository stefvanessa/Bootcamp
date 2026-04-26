import { OperationResult } from "../types";

/**
 * Create new 'OperationResult' object with a boolean value and a message.
 * 
 * @param result - Boolean value of object.
 * @param message - String message of object.
 * 
 * @returns 'OperationResult' object with a boolean value and a message.
 */
export function newOperationResult(result: boolean, message: string): OperationResult {
    return {
        result,
        message
    };
}