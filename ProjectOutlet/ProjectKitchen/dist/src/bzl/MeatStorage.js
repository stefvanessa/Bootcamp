"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeatStorage = void 0;
const enums_1 = require("../enums/enums");
const BaseStorage_1 = require("./BaseStorage");
class MeatStorage extends BaseStorage_1.BaseStorage {
    constructor() {
        super(enums_1.StorageVariations.meat);
    }
    addEntry(ingredient) {
        return super.addEntry(ingredient, enums_1.IngredientVariations.meat);
    }
    takeFromStorage(name, quantity) {
        return super.takeFromStorage(name, quantity, enums_1.StorageVariations.meat);
    }
    refill() {
        return super.refill(enums_1.StorageVariations.meat);
    }
}
exports.MeatStorage = MeatStorage;
