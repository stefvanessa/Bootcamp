import minimist from "minimist"

export function extractArguments(){
    return minimist(process.argv.slice(2));
}