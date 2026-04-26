"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Storage = void 0;
const uuid_1 = require("uuid");
const RawStorage_1 = require("./RawStorage");
const enums_1 = require("../enums/enums");
const MeatStorage_1 = require("./MeatStorage");
const defaultStorageConfig_1 = require("../config/defaultStorageConfig");
class Storage {
    id = (0, uuid_1.v4)();
    numberOfInstance = defaultStorageConfig_1.DEFAULT_STORAGE_NR_INSTANCE;
    constructor() { }
    /**
     * Method for getting the number of instances of each storage.
     * @returns a Map<StorageVarations,number> that represents how many storages of each type have been created.
     */
    getNumberOfInstances() {
        return this.numberOfInstance;
    }
    /**
     * Method for creating a new storage based on the type of storage passed as param
     * ,also updates the number of instances of each storage,
     * @param type - {@link StorageVariations} param that represents the type of storage that will be created,
     * @returns a new storage instance of the desired type,
     */
    createStorage(type) {
        switch (type) {
            case enums_1.StorageVariations.raw:
                this.updateNumberOfInstance(type);
                return new RawStorage_1.RawStorage();
            case enums_1.StorageVariations.meat:
                this.updateNumberOfInstance(type);
                return new MeatStorage_1.MeatStorage();
        }
    }
    /**
     * Method for updating the numberOfInstances when creating a new storage.
     * @param type - {@link StorageVariations} enum value that represents the type of storage we need to update the count of.
     */
    updateNumberOfInstance(type) {
        if (this.numberOfInstance.has(type)) {
            const instanceQuantity = this.numberOfInstance.get(type) + 1;
            this.numberOfInstance.set(type, instanceQuantity);
        }
        else {
            this.numberOfInstance.set(type, 1);
        }
    }
}
exports.Storage = Storage;
