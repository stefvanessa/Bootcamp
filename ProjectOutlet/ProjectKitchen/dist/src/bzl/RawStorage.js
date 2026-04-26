"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RawStorage = void 0;
const enums_1 = require("../enums/enums");
const BaseStorage_1 = require("./BaseStorage");
class RawStorage extends BaseStorage_1.BaseStorage {
    constructor() {
        super(enums_1.StorageVariations.raw);
    }
    addEntry(ingredient) {
        return super.addEntry(ingredient, enums_1.IngredientVariations.raw);
    }
    takeFromStorage(name, quantity) {
        return super.takeFromStorage(name, quantity, enums_1.StorageVariations.raw);
    }
    refill() {
        return super.refill(enums_1.StorageVariations.raw);
    }
}
exports.RawStorage = RawStorage;
