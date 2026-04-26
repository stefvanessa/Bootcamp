/**
 * Represents the type of a storage.
 * For example, a storage that holds only meat-related ingredients is a MEAT storage.
 */
export enum StorageType {
  RAW = "RAW",
  MEAT = "MEAT"
}

/**
 * Represents the operation performed over the storage.
 * Currently you can add ingredients or remove ingredients from the storage, so
 * this structure stores exactly these two operation names.
 */
export enum StorageQuantityUpdateOperation {
  ADD = "ADD",
  REMOVE = "REMOVE"
}