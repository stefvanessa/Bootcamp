"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INTERVAL_FOR_ADDING_CHEFS = exports.MAX_CHEFS_NUMBER = exports.DEFAULT_MAX_CHEFS_NUMBER = exports.MIN_CHEFS_NUMBER = void 0;
const configHelper_1 = require("../helper/configHelper");
const argv = (0, configHelper_1.extractArguments)();
exports.MIN_CHEFS_NUMBER = 1;
exports.DEFAULT_MAX_CHEFS_NUMBER = 3;
exports.MAX_CHEFS_NUMBER = (argv.maxNumberOfChefs || argv.maxNumberOfChefs === 0) ? argv.maxNumberOfChefs : exports.DEFAULT_MAX_CHEFS_NUMBER;
exports.INTERVAL_FOR_ADDING_CHEFS = 2000;
