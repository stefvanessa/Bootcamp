import { StorageStatus, StorageVariations } from '../enums/enums';
import { extractArguments } from "../helper/configHelper"

const argv = extractArguments()

export const DEFAULT_STORAGE_STATUS: StorageStatus = StorageStatus.available;
export const DEFAULT_STORAGE_REFILL_TIME: number = 10000;
export const STORAGE_REFILL_TIME = argv.timeForRefill ? argv.timeForRefill : DEFAULT_STORAGE_REFILL_TIME
export const DEFAULT_STORAGE_NR_INSTANCE: Map<StorageVariations, number> = new Map();
/**
 * SHOULD NEVER BE MORE THAN THE QUANTITY WITH WHICH WE REFILL THE STORAGE
 */
export const MAX_QUANTITY_TO_TAKE: number = 800;
export const DEFAULT_INGREDIENT_QUANTITY: number = 800; // MAX_QUANTITY_TO_TAKE should not be more than this

export const MIN_QUANTITY_TO_TAKE: number = 0;
export const MIN_QUANTITY_IN_STORAGE: number = 0; // the minimum amount in storage before the provisioner starts refilling the storage
export const MAX_REFILL_TIME_INTERVAL: number = 3000;
