import { extractArguments } from "../helper/configHelper"

const argv = extractArguments()

export const MIN_CHEFS_NUMBER = 1
export const DEFAULT_MAX_CHEFS_NUMBER = 3
export const MAX_CHEFS_NUMBER =  (argv.maxNumberOfChefs || argv.maxNumberOfChefs === 0) ? argv.maxNumberOfChefs : DEFAULT_MAX_CHEFS_NUMBER
export const INTERVAL_FOR_ADDING_CHEFS = 2000