import { describe, expect, test } from '@jest/globals';
import { Storage } from '../src/bzl';
import { StorageVariations } from '../src/enums/enums';
import { RawStorage } from '../src/bzl/RawStorage';
import { MeatStorage } from '../src/bzl/MeatStorage';
import { after } from 'lodash';

const storageFactory = new Storage();
describe('create storage', () => {
    test('creating a new storage will initialize a new instance of the provided storage type', () => {
        const rawStorage = storageFactory.createStorage(StorageVariations.raw);
        const meatStorage = storageFactory.createStorage(
            StorageVariations.meat
        );
        expect(rawStorage).toEqual(new RawStorage());
        expect(meatStorage).toEqual(new MeatStorage());
    });
});
