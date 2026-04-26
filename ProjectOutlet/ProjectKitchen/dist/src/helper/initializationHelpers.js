"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pickRandomNumberBetweenInterval = pickRandomNumberBetweenInterval;
exports.formatArrayForTable = formatArrayForTable;
const chalk_1 = __importDefault(require("chalk"));
function pickRandomNumberBetweenInterval(left, right) {
    const arithmeticForChoosingTheNumberOfProducts = Math.random() * (right - left + 1) + left;
    return Math.floor(arithmeticForChoosingTheNumberOfProducts);
}
function formatArrayForTable(array) {
    const formatedArray = [];
    array.forEach((entry) => {
        formatedArray.push([chalk_1.default.white.bold(entry.name.toUpperCase()), chalk_1.default.white.bold(entry.quantity.toString()), chalk_1.default.white.bold(entry.ingredientNames.join(', '))]);
    });
    return formatedArray;
}
