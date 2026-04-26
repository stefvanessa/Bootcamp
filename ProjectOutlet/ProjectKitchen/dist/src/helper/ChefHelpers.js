"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chooseRandomChefColor = chooseRandomChefColor;
const initializationHelpers_1 = require("./initializationHelpers");
function chooseRandomChefColor() {
    const chefColors = ["#c19ded", "#f277c1", "#7fd8f5", "#22AAA1", "#6d94ed", "#7ddbac", "#67dbc5", "#F9B9F2"];
    const firstIndex = 0;
    const lastIndex = chefColors.length - 1;
    const index = (0, initializationHelpers_1.pickRandomNumberBetweenInterval)(firstIndex, lastIndex);
    return chefColors[index];
}
