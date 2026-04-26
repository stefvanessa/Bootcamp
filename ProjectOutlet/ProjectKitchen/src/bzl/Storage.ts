import { v4 as uuidv4 } from 'uuid';
import { RawStorage } from './RawStorage';
import { StorageVariations } from '../enums/enums';
import { MeatStorage } from './MeatStorage';
import { IStorage } from '../interfaces/interfaces';
import { DEFAULT_STORAGE_NR_INSTANCE } from '../config/defaultStorageConfig';

export class Storage {
    id: string = uuidv4();
    private numberOfInstance: Map<StorageVariations, number> = DEFAULT_STORAGE_NR_INSTANCE;

    constructor() {}

    /**
     * Method for getting the number of instances of each storage.
     * @returns a Map<StorageVarations,number> that represents how many storages of each type have been created.
     */
    getNumberOfInstances(): Map<StorageVariations, number> {
        return this.numberOfInstance;
    }

    /**
     * Method for creating a new storage based on the type of storage passed as param
     * ,also updates the number of instances of each storage,
     * @param type - {@link StorageVariations} param that represents the type of storage that will be created,
     * @returns a new storage instance of the desired type,
     */
    createStorage(type: StorageVariations): IStorage {
        switch (type) {
            case StorageVariations.raw:
                this.updateNumberOfInstance(type);
                return new RawStorage();
            case StorageVariations.meat:
                this.updateNumberOfInstance(type);
                return new MeatStorage();
        }
    }

    /**
     * Method for updating the numberOfInstances when creating a new storage.
     * @param type - {@link StorageVariations} enum value that represents the type of storage we need to update the count of.
     */
    private updateNumberOfInstance(type: StorageVariations): void {
        if (this.numberOfInstance.has(type)) {
            const instanceQuantity = this.numberOfInstance.get(type)! + 1;
            this.numberOfInstance.set(type, instanceQuantity);
        } else {
            this.numberOfInstance.set(type, 1);
        }
    }
}
