import chalk from "chalk";
import { GoForPoolMessages, ErrorMessages } from "../config/messagesConfig";
import { GoFor } from "./GoFor";
import { GoForState } from "./GoForState";
import { UUID } from "node:crypto";
import { logGoForPool } from "../shared/logger";
import { getGoForLogLabel } from "../shared/goForLogLabel";
const minimumNumberOfGoFors: number = 0;
const maximumNumberOfGoFors: number = 10;

// const getNextGoForMessage = function (id: UUID) {
//     return console.log(chalk.bold.cyan(`This goFor is available for work: ${id}\n`));
// }

// const goForAddedMessage = function (length: number) {
//     return console.log(chalk.bold.cyan(`GoFor added to the pool, current number of available GoFors: ${length}\n`));
// }

export class GoForPool {
    private minGoFor: number;
    private maxGoFor: number;
    private goFors: GoFor[];
    private static goForPoolInstance: GoForPool;

    //This construct must be instanced only once.
    //singleton
    private constructor() {
        this.minGoFor = minimumNumberOfGoFors;
        this.maxGoFor = maximumNumberOfGoFors;
        this.goFors = [];   //An array with all the IDLE goFors.
    }


    static getInstance() {
        if (GoForPool.goForPoolInstance) {
            return this.goForPoolInstance;
        } else {
            GoForPool.goForPoolInstance = new GoForPool();
            return this.goForPoolInstance;
        }
    }


    /**
* This method adds a new GoFor instance to the goFor pool.
* @remarks
* @param goFor - The GoFor that will be added to the queue
*  - This method should respect the maxGoFor limit.
*  - This method should check if the param goFor is not in the pool yet and if the goFor passed has the status equal to IDLE;
*  - If the instance exist in the pool already it does not add it again and @returns goForAlreadyInThePool 
* @returns goForAdded - A message that tells that the goFor was added to the pool goForAdded.
*/
    public addGoFor(goFor: GoFor): string {
        if (this.goFors.length >= this.maxGoFor) { // if the goForPool is full then can not add an other goFor
            throw new Error(ErrorMessages.maximumLimitReached);

        } else if (goFor.getStatus() !== GoForState.IDLE) { // if the goFor you want to add has an Active state, then throw error, the goForPool should only have Idle goFors
            throw new Error(ErrorMessages.goForWrongState);

        } else if (this.checkGoForDuplicates(goFor) === true) { // if the GoFor is already in the pool, it is not added back
            throw new Error(ErrorMessages.goForAlreadyInThePool);

        } else {
            this.goFors.push(goFor);// if none of the presented cases match then add  the goFor to the pool
            // goForAddedMessage(this.goFors.length) BEFORE CENTRALIZING MESSAGES   
            logGoForPool(`${getGoForLogLabel(goFor)} added to the pool, current number of available GoFors: ${this.goFors.length}`);
            return GoForPoolMessages.goForAdded;
        }

    }

    /**
 * This method checks for goFor duplicates.
 * @remarks
 * @param goFor - The GoFor instance
 * @returns true - There are duplicates - the goFor is already in the pool
 *          false - There are no duplicates - when the goFor is not in the pool
 */
    private checkGoForDuplicates(goFor: GoFor): boolean {
        if (this.goFors.includes(goFor) == false) {
            return false;   // there are no duplicates
        } else {
            return true; // there are duplicates
        }
    }

    /**
* This method removes a GoFor instance from goFor pool.
* @param goFor - the GoFor instance that will be removed.
*              -If it is not in the GoFors[] array, it @returns goForNotFound.
* @remarks 
* This method should respect the minGoFor.
* Is called when the an order is assigned to a goFor.
* @returns goForRemoved - If the goFor instance got removed from the goFors[] array. 
*
*/
    public removeGoFor(goFor: GoFor): string | Error {
        if (this.goFors.length <= this.minGoFor) { // if the length of the goForPool is <= the the minimum goFor Pool limit, can not remove the goFor
            throw new Error(ErrorMessages.minimumLimitReached);
        } else {

            const goForIndex = this.goFors.indexOf(goFor);
            if (goForIndex === -1) { // makes sure that the goFor you want to remove is actually in the pool
                throw new Error(ErrorMessages.goForNotFound); // if it is not there then throw error
            } else
                this.goFors.splice(goForIndex, 1); // remove the goFor

        }

        return GoForPoolMessages.goForRemoved;

    }


    /**
* This method selects the next available or idle GoFor from the pool, and then removes it from the pool.
* @returns The available GoFor instance, or noAvailableGoFors if none are available.
* @remarks 
* This method is used when a new order must be assigned for processing.
* It removes the returned goFor by calling the method removeGoFor();
* Sets the status of the  removed goFor to ACTIVE.
*/


    public getNextGoFor(): GoFor {
        if (this.goFors.length > this.minGoFor) {
            const returnedGoFor = this.goFors[0]!; //the first goFor from the poForPool
            this.removeGoFor(returnedGoFor);       // removes that goFor from the pool
            returnedGoFor.setStatus(GoForState.ACTIVE);   // sets its status to active
            // getNextGoForMessage(returnedGoFor.id); BEFORE CENTRALIZING MESSAGES
            logGoForPool(`${getGoForLogLabel(returnedGoFor)} is available for work: ${returnedGoFor.id}`);
            return returnedGoFor;
        } else
            throw new Error(ErrorMessages.noAvailableGoFors);   // if the pool length is equal smaller than the minimum limit , throw an error
    }



    /**
* This method is used to have access to the goFors[] array.
* @returns the goFors[] array;
*/
    public getGoFors() {
        return this.goFors;
    }

    public setGoFor(newGoFors: GoFor[]) {
        this.goFors = newGoFors;
    }

    public getMaxGoFor() {
        return this.maxGoFor;
    }

    public getMinGoFor() {
        return this.minGoFor;
    }
    public getAvailableNumberOfGoFors() {
        const result = this.maxGoFor - this.minGoFor;
        return result;
    }

}