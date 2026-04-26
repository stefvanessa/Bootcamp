import { extractArguments } from "../helper/configHelper"

const argv = extractArguments()

export const ORDER_DEFAULT_TTL = 180000
export const ORDER_TTL = (argv.orderTTL || argv.maxNumberOfChefs === 0) ? argv.orderTTL : ORDER_DEFAULT_TTL
export const MIN_PRODUCT_ENTRIES = 1
export const MAX_PRODUCT_ENTRIES = 5
export const DEFAULT_CLIENT_ID = ""