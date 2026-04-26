/**
 * Utility function used to wait n miliseconds before executing next code.
 * 
 * @param ms - Milliseconds to wait.
 * 
 * @returns Promise that resolves after ms milliseconds.
 */
export const delay = (ms: number) => new Promise(res => setTimeout(res, ms));