import chalk from "chalk";

export function pickRandomNumberBetweenInterval(left: number, right: number){
    const arithmeticForChoosingTheNumberOfProducts = Math.random() * (right - left + 1) + left 
    return Math.floor(arithmeticForChoosingTheNumberOfProducts);
}

export function formatArrayForTable(array: { name: string, quantity: number, ingredientNames: string[]}[]){
    const formatedArray: Array<[string, string, string]> = []
    array.forEach((entry) => {
        formatedArray.push([chalk.white.bold(entry.name.toUpperCase()), chalk.white.bold(entry.quantity.toString()), chalk.white.bold(entry.ingredientNames.join(', '))])
    })
    return formatedArray
}