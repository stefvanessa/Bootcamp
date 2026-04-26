"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM = exports.INVALID_MAX_CAPACITY = exports.INVALID_MIN_CAPACITY = exports.INVALID_CONFIGURATED_MAX_CAPACITY = exports.INVALID_CONFIGURATED_MIN_CAPACITY = void 0;
const defaultChefPoolConfig_1 = require("../config/defaultChefPoolConfig");
exports.INVALID_CONFIGURATED_MIN_CAPACITY = "The configurated minimum capacity cannot be smaller than 0";
exports.INVALID_CONFIGURATED_MAX_CAPACITY = "The configurated maximum capacity cannot be smaller or equal to 0";
exports.INVALID_MIN_CAPACITY = `The minimum capacity cannot be smaller than ${defaultChefPoolConfig_1.MIN_CHEFS_NUMBER}`;
exports.INVALID_MAX_CAPACITY = `The maximum capacity cannot be smaller than ${defaultChefPoolConfig_1.MIN_CHEFS_NUMBER} or bigger than ${defaultChefPoolConfig_1.MAX_CHEFS_NUMBER}`;
exports.MAXIMUM_CAPACITY_SMALLER_THAN_MINIMUM = "The maximum capacity cannot be smaller than the minimum capacity";
