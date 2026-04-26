import { DEFAULT_AUTOMATIC_TIMER } from '../config/defaultToolConfig';
import { INVALID_TIMER } from '../errorMessages/toolErrorMessages';
import { validTimer } from '../helper/BaseToolHelpers';
import { IAutomatic } from '../interfaces/interfaces';

export abstract class Automatic implements IAutomatic {
    private timer: number;

    constructor(timer?: number) {
        if (timer && validTimer(timer)) {
            this.timer = timer;
        } else {
            this.timer = DEFAULT_AUTOMATIC_TIMER;
        }
    }

    /**
     * Method for setting the timer of a tool
     * @param timer - integer between 0 and MAX_TIMER(see config)
     * @returns true after setting the timer successfully
     * @throws if a number that is < 0 or > MAX_TIMER has been passed as param
     */
    setTimer(timer: number): boolean {
        if (validTimer(timer)) {
            this.timer = timer;
            return true;
        } else {
            throw Error(INVALID_TIMER);
        }
    }

    /**
     * @returns a integer between 0 and MAX_TIMER(see config) that represents the timer set to the tool 
     */
    getTimer(): number {
        return this.timer;
    }
}
