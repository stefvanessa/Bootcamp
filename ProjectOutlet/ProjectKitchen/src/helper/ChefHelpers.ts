import { pickRandomNumberBetweenInterval } from "./initializationHelpers";

export function chooseRandomChefColor(){
    const chefColors = ["#c19ded", "#f277c1", "#7fd8f5", "#22AAA1", "#6d94ed", "#7ddbac", "#67dbc5", "#F9B9F2"];
    const firstIndex = 0;
    const lastIndex = chefColors.length - 1
    const index = pickRandomNumberBetweenInterval(firstIndex, lastIndex);
    return chefColors[index]
}