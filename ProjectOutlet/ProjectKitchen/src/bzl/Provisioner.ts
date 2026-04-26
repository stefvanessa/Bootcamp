import { DEFAULT_PROVISIONER_REFILL_TIME_INTERVAL } from '../config/defaultProvisionerConfig';
import { MAX_REFILL_TIME_INTERVAL } from '../config/defaultStorageConfig';
import { PROVISIONER_FINISHED, PROVISIONER_STARTS } from '../infoMessages/provisionerMessages';
import { IStorage } from '../interfaces/interfaces';

const MIN_CHECK_INTERVAL = 0;

export class Provisioner {
    private checkTimeInterval: number;

    /**
     * @param checkTimeInterval - integer greater than 0 (miliseconds) that represents
     * how often the storage will be checked if it needs refilling.
     */
    constructor(checkTimeInterval?: number) {
        if (
            checkTimeInterval &&
            Number.isInteger(checkTimeInterval) &&
            checkTimeInterval > MIN_CHECK_INTERVAL &&
            checkTimeInterval < MAX_REFILL_TIME_INTERVAL
        ) {
            this.checkTimeInterval = checkTimeInterval;
        } else {
            this.checkTimeInterval = DEFAULT_PROVISIONER_REFILL_TIME_INTERVAL;
        }
    }

    /**
     * Method that periodically checks if the storage passed as a param needs refilling.
     * If it does, then it will be refilled.
     * @param storage - the storage object that will be checked, periodically, if it needs refilling.
     */
    startCheckingStorage(storage: IStorage, storageName: string): boolean {
        if(process.env.NODE_ENV !== "test"){
            setInterval(() => {
                if (storage.needsRefill()) {
                    console.log(PROVISIONER_STARTS + storageName + " storage.");
                    storage.refill().then(() => {
                        console.log(PROVISIONER_FINISHED + storageName + " storage.");
                    });
                }
            }, this.checkTimeInterval);
        } else {
            if (storage.needsRefill()) {
                console.log(PROVISIONER_STARTS + storageName + " storage.");
                storage.refill().then(() => {
                    console.log(PROVISIONER_FINISHED + storageName + " storage.");
                });
            } 
        }
        return true;
    }
}
