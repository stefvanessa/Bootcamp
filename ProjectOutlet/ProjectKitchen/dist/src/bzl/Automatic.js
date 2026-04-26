"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Automatic = void 0;
const defaultToolConfig_1 = require("../config/defaultToolConfig");
const toolErrorMessages_1 = require("../errorMessages/toolErrorMessages");
const BaseToolHelpers_1 = require("../helper/BaseToolHelpers");
class Automatic {
    timer;
    constructor(timer) {
        if (timer && (0, BaseToolHelpers_1.validTimer)(timer)) {
            this.timer = timer;
        }
        else {
            this.timer = defaultToolConfig_1.DEFAULT_AUTOMATIC_TIMER;
        }
    }
    /**
     * Method for setting the timer of a tool
     * @param timer - integer between 0 and MAX_TIMER(see config)
     * @returns true after setting the timer successfully
     * @throws if a number that is < 0 or > MAX_TIMER has been passed as param
     */
    setTimer(timer) {
        if ((0, BaseToolHelpers_1.validTimer)(timer)) {
            this.timer = timer;
            return true;
        }
        else {
            throw Error(toolErrorMessages_1.INVALID_TIMER);
        }
    }
    /**
     * @returns a integer between 0 and MAX_TIMER(see config) that represents the timer set to the tool
     */
    getTimer() {
        return this.timer;
    }
}
exports.Automatic = Automatic;
