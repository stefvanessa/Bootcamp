"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const RawStorage_1 = require("../src/bzl/RawStorage");
const MeatStorage_1 = require("../src/bzl/MeatStorage");
const storageFactory = new bzl_1.Storage();
(0, globals_1.describe)('create storage', () => {
    (0, globals_1.test)('creating a new storage will initialize a new instance of the provided storage type', () => {
        const rawStorage = storageFactory.createStorage(enums_1.StorageVariations.raw);
        const meatStorage = storageFactory.createStorage(enums_1.StorageVariations.meat);
        (0, globals_1.expect)(rawStorage).toEqual(new RawStorage_1.RawStorage());
        (0, globals_1.expect)(meatStorage).toEqual(new MeatStorage_1.MeatStorage());
    });
});
