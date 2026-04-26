import { GLOBAL_MAX_TIME_FOR_MAINTAIN, GLOBAL_MAX_TOOL_NR_OF_USE, MAX_TIMER } from '../config/defaultToolConfig';

const DEFAULT_MIN_NR_OF_USE = 0
const DEFAULT_MIN_TIME_FOR_MAINTAIN = 0;

/**
 * Function that checks if the timer param provided is valid.
 * @param timer - integer between 0 and MAX_TIMER(see config) that represents the time in miliseconds for how much the Tool will work.
 * @returns true if the timer is valid, returns false otherwise.
 */
export function validTimer(timer: number): boolean {
    if (Number.isInteger(timer) && timer > 0 && timer <= MAX_TIMER) {
        return true;
    } else {
        return false;
    }
}

/**
 * Function that checks if the maxNrOfUse param provided is valid.
 * @param maxNrOfUse - integer between 0 and GLOBAL_MAX_TOOL_NR_OF_USE(see config) that represents how many uses the
 * tool can go through, before it needs maintianing.
 * @returns true if the maxNrOfUse is valid, returns false otherwise.
 */
export function validMaxNrOfUse(maxNrOfUse: number): boolean {
    if (
        Number.isInteger(maxNrOfUse) &&
        maxNrOfUse > DEFAULT_MIN_NR_OF_USE &&
        maxNrOfUse <= GLOBAL_MAX_TOOL_NR_OF_USE
    ) {
        return true;
    } else {
        return false;
    }
}

/**
 * Function that cheks if the timeForMaintain param provided is valid.
 * @param timeForMaintain - integer between 0 and GLOBAL_MAX_TIME_FOR_MAINTAIN(see config) that represents the max
 * ammount miliseconds the timeForMaintain can be set to.
 * @returns true if the timeForMaintain is valid, returns false otherwise.
 */
export function validTimeForMaintain(timeForMaintain: number): boolean {
    if (
        Number.isInteger(timeForMaintain) &&
        timeForMaintain > DEFAULT_MIN_TIME_FOR_MAINTAIN &&
        timeForMaintain < GLOBAL_MAX_TIME_FOR_MAINTAIN
    ) {
        return true;
    } else {
        return false;
    }
}
