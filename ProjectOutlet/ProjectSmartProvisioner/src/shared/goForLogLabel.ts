import { GoFor } from "../GoFor/GoFor";

const goForLabels = new Map<GoFor, string>();
let nextGoForNumber = 1;

export function getGoForLogLabel(goFor: GoFor): string {
    const existingLabel = goForLabels.get(goFor);

    if (existingLabel) {
        return existingLabel;
    } else {
        const newLabel = `GoFor${nextGoForNumber}`;
        goForLabels.set(goFor, newLabel);
        nextGoForNumber++;
        return newLabel;
    }

}