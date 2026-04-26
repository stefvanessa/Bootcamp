"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Provisioner = void 0;
const defaultProvisionerConfig_1 = require("../config/defaultProvisionerConfig");
const defaultStorageConfig_1 = require("../config/defaultStorageConfig");
const provisionerMessages_1 = require("../infoMessages/provisionerMessages");
const MIN_CHECK_INTERVAL = 0;
class Provisioner {
    checkTimeInterval;
    /**
     * @param checkTimeInterval - integer greater than 0 (miliseconds) that represents
     * how often the storage will be checked if it needs refilling.
     */
    constructor(checkTimeInterval) {
        if (checkTimeInterval &&
            Number.isInteger(checkTimeInterval) &&
            checkTimeInterval > MIN_CHECK_INTERVAL &&
            checkTimeInterval < defaultStorageConfig_1.MAX_REFILL_TIME_INTERVAL) {
            this.checkTimeInterval = checkTimeInterval;
        }
        else {
            this.checkTimeInterval = defaultProvisionerConfig_1.DEFAULT_PROVISIONER_REFILL_TIME_INTERVAL;
        }
    }
    /**
     * Method that periodically checks if the storage passed as a param needs refilling.
     * If it does, then it will be refilled.
     * @param storage - the storage object that will be checked, periodically, if it needs refilling.
     */
    startCheckingStorage(storage, storageName) {
        if (process.env.NODE_ENV !== "test") {
            setInterval(() => {
                if (storage.needsRefill()) {
                    console.log(provisionerMessages_1.PROVISIONER_STARTS + storageName + " storage.");
                    storage.refill().then(() => {
                        console.log(provisionerMessages_1.PROVISIONER_FINISHED + storageName + " storage.");
                    });
                }
            }, this.checkTimeInterval);
        }
        else {
            if (storage.needsRefill()) {
                console.log(provisionerMessages_1.PROVISIONER_STARTS + storageName + " storage.");
                storage.refill().then(() => {
                    console.log(provisionerMessages_1.PROVISIONER_FINISHED + storageName + " storage.");
                });
            }
        }
        return true;
    }
}
exports.Provisioner = Provisioner;
