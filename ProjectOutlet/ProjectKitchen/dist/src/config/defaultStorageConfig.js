"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_REFILL_TIME_INTERVAL = exports.MIN_QUANTITY_IN_STORAGE = exports.MIN_QUANTITY_TO_TAKE = exports.DEFAULT_INGREDIENT_QUANTITY = exports.MAX_QUANTITY_TO_TAKE = exports.DEFAULT_STORAGE_NR_INSTANCE = exports.STORAGE_REFILL_TIME = exports.DEFAULT_STORAGE_REFILL_TIME = exports.DEFAULT_STORAGE_STATUS = void 0;
const enums_1 = require("../enums/enums");
const configHelper_1 = require("../helper/configHelper");
const argv = (0, configHelper_1.extractArguments)();
exports.DEFAULT_STORAGE_STATUS = enums_1.StorageStatus.available;
exports.DEFAULT_STORAGE_REFILL_TIME = 10000;
exports.STORAGE_REFILL_TIME = argv.timeForRefill ? argv.timeForRefill : exports.DEFAULT_STORAGE_REFILL_TIME;
exports.DEFAULT_STORAGE_NR_INSTANCE = new Map();
/**
 * SHOULD NEVER BE MORE THAN THE QUANTITY WITH WHICH WE REFILL THE STORAGE
 */
exports.MAX_QUANTITY_TO_TAKE = 800;
exports.DEFAULT_INGREDIENT_QUANTITY = 800; // MAX_QUANTITY_TO_TAKE should not be more than this
exports.MIN_QUANTITY_TO_TAKE = 0;
exports.MIN_QUANTITY_IN_STORAGE = 0; // the minimum amount in storage before the provisioner starts refilling the storage
exports.MAX_REFILL_TIME_INTERVAL = 3000;
