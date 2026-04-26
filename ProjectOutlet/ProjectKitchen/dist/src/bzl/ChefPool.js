"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChefPool = void 0;
const unique_names_generator_1 = require("unique-names-generator");
const defaultChefPoolConfig_1 = require("../config/defaultChefPoolConfig");
const enums_1 = require("../enums/enums");
const chefPoolErrorMessages_1 = require("../errorMessages/chefPoolErrorMessages");
const chefPoolMessages_1 = require("../infoMessages/chefPoolMessages");
const Chef_1 = require("./Chef");
const ChefHelpers_1 = require("../helper/ChefHelpers");
const chalk_1 = __importDefault(require("chalk"));
const monitor_1 = require("../../monitor/monitor");
class ChefPool {
    minChefs;
    maxChefs;
    chefs = [];
    static nrOfChefs = 0;
    static nrOfIdleChefs = 0;
    static nrOfBusyChefs = 0;
    // TO DO: Add method to choose an idle chef after a certain interval of time
    /**
     * Creates a ChefPool instance
     * @param {number} minChefs The minimum number of chefs
     * @param {number} maxChefs The maximum number of chefs
     *
     * @throws If the configurated minimum value - MIN_CHEFS_NUMBER - is smaller than 0
     * @throws If the configurated maximum value - MAX_CHEFS_NUMBER - is smaller than or equal to 0
     * @throws If MAX_CHEFS_NUMBER is smaller than MIN_CHEFS_NUMBER
     * @throws If minChefs is smaller than MIN_CHEFS_NUMBER
     * @throws If maxChefs is bigger than MAX_CHEFS_NUMBER
     * @throws If maxChefs is smaller than minChefs
     */
    constructor(minChefs, maxChefs) {
        this.validateConstructor(minChefs, maxChefs);
        this.minChefs = minChefs;
        this.maxChefs = maxChefs;
        monitor_1.monitoringMethods.set(ChefPool.name, this.getStats);
    }
    /**
     * @returns an object containing the values of the members that monitor statistics
     */
    getStats() {
        return {
            nrOfIdleChefs: ChefPool.nrOfIdleChefs,
            nrOfChefs: ChefPool.nrOfChefs,
            nrOfBusyChefs: ChefPool.nrOfBusyChefs
        };
    }
    /**
     * After a given interval of time, adds new chefs into the chef pool, until
     * it reaches the maximum capacity
     * @param interval The time interval
     */
    fillChefPool(interval) {
        setInterval(() => {
            if (this.chefs.length < this.maxChefs) {
                const randomName = (0, unique_names_generator_1.uniqueNamesGenerator)({ dictionaries: [unique_names_generator_1.names] });
                const randomColor = (0, ChefHelpers_1.chooseRandomChefColor)();
                const message = this.addChefs(new Chef_1.Chef(randomName, randomColor));
                if (message === chefPoolMessages_1.CHEF_ADDED) {
                    console.log("\n" + chalk_1.default.hex(randomColor)(`Chef ${randomName} was added to the chef pool.`));
                }
                ChefPool.nrOfIdleChefs++;
                ChefPool.nrOfChefs++;
            }
        }, interval);
    }
    /**
     * Adds a new chef to the chef pool
     * @param {Chef} chef Will be added to the chef pool
     * @returns {string} Confirmation message
     * @returns {string} Message if the chef already exists
     * @returns {string} Message if the maximum capacity of the chef pool was reached and chef couldn't be added
     */
    addChefs(chef) {
        const existingChef = this.chefs.find((c) => c.getChefID() === chef.getChefID());
        if (existingChef === undefined) {
            if (this.chefs.length < this.maxChefs) {
                this.chefs.push(chef);
                return chefPoolMessages_1.CHEF_ADDED;
            }
            return chefPoolMessages_1.CHEF_POOL_MAX_CAPACITY_WAS_REACHED;
        }
        else {
            return chefPoolMessages_1.PROVIDED_CHEF_ALREADY_EXISTS;
        }
    }
    /**
     * Searches a chef by it's ID and removes it from the chef pool
     * @param {Chef} chefID The ID
     * @returns {string} Confirmation message
     * @returns {string} Message if the chef does not exist in the pool
     * @returns {string}  Message if the minimum capacity of the chef pool was reached and chef couldn't be removed
     */
    removeChef(chefID) {
        const updatedChefs = this.chefs.filter((c) => c.getChefID() !== chefID);
        if (updatedChefs.length < this.minChefs) {
            return chefPoolMessages_1.CHEF_POOL_MAX_CAPACITY_WAS_REACHED;
        }
        if (updatedChefs.length === this.chefs.length) {
            return chefPoolMessages_1.CHEF_DOES_NOT_EXIST;
        }
        this.chefs = updatedChefs;
        return chefPoolMessages_1.CHEF_REMOVED;
    }
    /**
     * Searches for an idle chef in the chef pool
     * @returns {Chef} The first idle chef in the chef pool
     * @returns {null} If there are no idle chefs in the chef pool
     */
    chooseIdleChef() {
        const idleChef = this.chefs.find((c) => c.getChefState() === enums_1.ChefStateEnum.idle);
        if (idleChef !== undefined) {
            return idleChef;
        }
        else {
            return null;
        }
    }
    /**
     * @returns The number of chefs that are in the chef pool
     */
    getPoolSize() {
        return this.chefs.length;
    }
    /**
     * @param {number} minChefs The minimum number of chefs
     * @param {number} maxChefs The maximum number of chefs
     *
     * @throws If the configurated minimum value - MIN_CHEFS_NUMBER - is smaller than 0
     * @throws If the configurated maximum value - MAX_CHEFS_NUMBER - is smaller than or equal to 0
     * @throws If  MAX_CHEFS_NUMBER is smaller than MIN_CHEFS_NUMBER
     * @throws If minChefs is smaller than MIN_CHEFS_NUMBER
     * @throws If maxChefs is bigger than MAX_CHEFS_NUMBER
     * @throws If maxChefs is smaller than minChefs
     */
    validateConstructor(minChefs, maxChefs) {
        if (defaultChefPoolConfig_1.MIN_CHEFS_NUMBER < 0) {
            throw new Error(chefPoolErrorMessages_1.INVALID_CONFIGURATED_MIN_CAPACITY);
        }
        if (defaultChefPoolConfig_1.MAX_CHEFS_NUMBER <= 0) {
            throw new Error(chefPoolErrorMessages_1.INVALID_CONFIGURATED_MAX_CAPACITY);
        }
        if (defaultChefPoolConfig_1.MAX_CHEFS_NUMBER < defaultChefPoolConfig_1.MIN_CHEFS_NUMBER) {
            throw new Error(chefPoolErrorMessages_1.MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM);
        }
        if (minChefs < defaultChefPoolConfig_1.MIN_CHEFS_NUMBER) {
            throw new Error(chefPoolErrorMessages_1.INVALID_MIN_CAPACITY);
        }
        if (maxChefs > defaultChefPoolConfig_1.MAX_CHEFS_NUMBER) {
            throw new Error(chefPoolErrorMessages_1.INVALID_MAX_CAPACITY);
        }
        if (maxChefs < minChefs) {
            throw new Error(chefPoolErrorMessages_1.MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM);
        }
    }
}
exports.ChefPool = ChefPool;
