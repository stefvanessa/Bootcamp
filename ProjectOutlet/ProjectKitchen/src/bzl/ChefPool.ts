import { uniqueNamesGenerator, names } from "unique-names-generator";
import { INTERVAL_FOR_ADDING_CHEFS, MAX_CHEFS_NUMBER, MIN_CHEFS_NUMBER } from "../config/defaultChefPoolConfig";
import { ChefStateEnum } from "../enums/enums";
import { INVALID_CONFIGURATED_MIN_CAPACITY, INVALID_CONFIGURATED_MAX_CAPACITY, MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM, INVALID_MIN_CAPACITY, INVALID_MAX_CAPACITY } from "../errorMessages/chefPoolErrorMessages";
import { CHEF_ADDED, CHEF_DOES_NOT_EXIST, CHEF_POOL_MAX_CAPACITY_WAS_REACHED, CHEF_REMOVED, PROVIDED_CHEF_ALREADY_EXISTS } from "../infoMessages/chefPoolMessages";
import { Chef } from "./Chef";
import { chooseRandomChefColor } from "../helper/ChefHelpers";
import chalk from "chalk";
import { IChefPoolStats } from "../interfaces/interfaces";
import { monitoringMethods } from "../../monitor/monitor";

export class ChefPool{
    private minChefs: number;
    private maxChefs: number;
    private chefs: Chef[] = [];

    static nrOfChefs: number = 0;
    static nrOfIdleChefs: number = 0;
    static nrOfBusyChefs: number = 0;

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
    constructor(minChefs: number, maxChefs: number){
        this.validateConstructor(minChefs, maxChefs);
        this.minChefs = minChefs
        this.maxChefs = maxChefs
        monitoringMethods.set(ChefPool.name, this.getStats)
    }

    /**
     * @returns an object containing the values of the members that monitor statistics
     */
    getStats(): IChefPoolStats{
        return {
            nrOfIdleChefs: ChefPool.nrOfIdleChefs,
            nrOfChefs: ChefPool.nrOfChefs,
            nrOfBusyChefs: ChefPool.nrOfBusyChefs
        }
    }

    /**
     * After a given interval of time, adds new chefs into the chef pool, until
     * it reaches the maximum capacity
     * @param interval The time interval
     */
    fillChefPool(interval: number){
        setInterval(() => {
            if(this.chefs.length < this.maxChefs){
                const randomName = uniqueNamesGenerator({ dictionaries: [names] })
                const randomColor = chooseRandomChefColor()
                const message = this.addChefs(new Chef(randomName, randomColor))
                if(message === CHEF_ADDED){
                    console.log("\n" + chalk.hex(randomColor)(`Chef ${randomName} was added to the chef pool.`))
                }
                ChefPool.nrOfIdleChefs ++;
                ChefPool.nrOfChefs ++;
            }
        }, interval)
    }

    /**
     * Adds a new chef to the chef pool
     * @param {Chef} chef Will be added to the chef pool
     * @returns {string} Confirmation message
     * @returns {string} Message if the chef already exists
     * @returns {string} Message if the maximum capacity of the chef pool was reached and chef couldn't be added
     */
    addChefs(chef: Chef): string{
        const existingChef = this.chefs.find((c) => c.getChefID() === chef.getChefID());
        if(existingChef === undefined){
            if(this.chefs.length < this.maxChefs){
                this.chefs.push(chef);
                return CHEF_ADDED;
            }
            return CHEF_POOL_MAX_CAPACITY_WAS_REACHED;
        }
        else{
            return PROVIDED_CHEF_ALREADY_EXISTS;
        }
        
    }

    /**
     * Searches a chef by it's ID and removes it from the chef pool
     * @param {Chef} chefID The ID
     * @returns {string} Confirmation message
     * @returns {string} Message if the chef does not exist in the pool
     * @returns {string}  Message if the minimum capacity of the chef pool was reached and chef couldn't be removed
     */
    removeChef(chefID: string): string{
        const updatedChefs = this.chefs.filter((c) => c.getChefID() !== chefID)
        if(updatedChefs.length < this.minChefs){
            return CHEF_POOL_MAX_CAPACITY_WAS_REACHED
        }
        if(updatedChefs.length === this.chefs.length){
            return CHEF_DOES_NOT_EXIST
        }
        this.chefs = updatedChefs
        return CHEF_REMOVED
    }

    /**
     * Searches for an idle chef in the chef pool
     * @returns {Chef} The first idle chef in the chef pool
     * @returns {null} If there are no idle chefs in the chef pool
     */
    chooseIdleChef(): Chef | null{
        const idleChef = this.chefs.find((c) => c.getChefState() === ChefStateEnum.idle);
        if(idleChef !== undefined){
            return idleChef;
        }
        else{
            return null;
        }
    }

    /**
     * @returns The number of chefs that are in the chef pool
     */
    getPoolSize(): number{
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
    private validateConstructor(minChefs: number, maxChefs: number){
        if(MIN_CHEFS_NUMBER < 0){
            throw new Error(INVALID_CONFIGURATED_MIN_CAPACITY)
        }
        if(MAX_CHEFS_NUMBER <= 0){
            throw new Error(INVALID_CONFIGURATED_MAX_CAPACITY)
        }
        if(MAX_CHEFS_NUMBER < MIN_CHEFS_NUMBER){
            throw new Error(MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM)
        }
        if(minChefs < MIN_CHEFS_NUMBER){
            throw new Error(INVALID_MIN_CAPACITY)
        }
        if(maxChefs > MAX_CHEFS_NUMBER){
            throw new Error(INVALID_MAX_CAPACITY);
        }
        if(maxChefs < minChefs){
            throw new Error(MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM)
        }
    }

}