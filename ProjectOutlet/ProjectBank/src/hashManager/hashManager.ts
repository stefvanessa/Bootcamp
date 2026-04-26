import { HASH_TYPE } from "../const";
import { plainObject } from "../types";

const crypto = require('crypto');

/**
 * Singleton HashManager class.
 * Manages hashing operations.
 */
export class HashManager {
    /**
     * Singleton HashManager class instance
     */
    static instance: HashManager;

    private constructor() { }

    /**
    * Creates instance of singleton HashManager class.
    */
    private static createInstance(): void {
        HashManager.instance = new HashManager();
    }

    /**
    * Gets the singleton HashManager class instance.
    */
    public static getInstance(): HashManager {
        if (!HashManager.instance) {
            this.createInstance();

            return HashManager.instance;
        }
        return HashManager.instance;
    }

    /**
     * Hashes a given string.
     * 
     * @param str - String to hash.
     * 
     * @returns String hash of given string.
     */
    private hashString(str: string): string {
        return crypto.createHash(HASH_TYPE).update(str).digest('hex');
    }

    /**
     * Hashes a given entry by first converting it to a string and then hashing it.
     * 
     * @param entry - Entry to hash - string or number.
     * 
     * @returns String hash of given entry.
     */
    public hashEntry(entry: string | number): string {
        const entryString = entry.toString();

        return this.hashString(entryString);
    }

    /**
     * Hashes a given object.
     * 
     * @param obj - Object to hash.
     * 
     * @returns New object with hashed values of original object.
     */
    public hashObject<T extends object>(obj: T): T {
        let hashedObject: plainObject = {};

        try {
            // hash each entry of the object
            for (const [key, value] of Object.entries(obj)) {
                const hashedValue = this.hashEntry(value);

                hashedObject[key] = hashedValue;
            }
        } catch (e) {
            console.log((e as Error).message);
        } finally {
            return hashedObject as T;
        }
    }
}