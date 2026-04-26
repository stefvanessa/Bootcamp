/**
 * Status of tools:
 * - idle = "IDLE" -> the tool is currently not in use and available
 * - working = "WORKING" -> the tool is currently in use and not available
 */
export enum ToolStatus {
    idle = 'IDLE',
    working = 'WORKING',
}
/**
 * Status of storage:
 * - available = "AVAILABLE" -> the tool is currently not refilling and can be accessed
 * - refilling = "REFILLING" -> the tool is currently refilling and cannot be accessed
 */
export enum StorageStatus {
    available = 'AVAILABLE',
    refilling = 'REFILLING',
}

/**
 * Action type of blocking tools:
 * - idle = "NO ACTION" -> the tool is currently not in use and available
 * - fry = "TOOL IS FRYING USING THE GRILL" -> the tool is currently frying using the stove
 * - grill = "TOOL IS GRILLING USING THE GRILL" -> the tool is currently grilling using the grill
 */
export enum ActionType {
    idle = 'NO ACTION',
    fry = 'TOOL IS FRYING USING THE STOVE',
    grill = 'TOOL IS GRILLING USING THE GRILL',
}

/**
 * Variations of tools:
 * - slicer = "Non-Blocking tool used for slicing raw ingredients"
 * - mixer = "Non-Blocking tool used for mixing raw ingredients"
 * - stove = "Blocking tool used for frying meat"
 * - grill = "Blocking tool used for grilling meat"
 * - none = "None"
 */
export enum ToolVariations {
    slicer = 'Slicer',
    mixer = 'Mixer',
    stove = 'Stove',
    grill = 'Grill',
    none = "None",
}

/**
 * Types of tools:
 * - nonBlocking = "Non-Blocking tool",
 * - blocking = "Blocking tool"
 */
export enum ToolType {
    nonBlocking = 'Non-Blocking tool',
    blocking = 'Blocking tool',
}

/**
 * Types of storages:
 * - raw = "Storage for raw ingredients"
 * - meat = "Storage for meat"
 */
export enum StorageVariations {
    raw = 'Storage for raw ingredients',
    meat = 'Storage for meat',
}

/**
 * Types of ingredients:
 * - raw = "Raw ingredients"
 * - meat = "Meat"
 */
export enum IngredientVariations {
    raw = 'Raw',
    meat = 'Meat',
}

/**
 * Different states for the ingredients:
 * - new = "The ingredient was just taken from the recipe",
 * - takenFromTheStorage = "The ingredient was taken from storage"
 * - inProgress = "The ingredient is used added in the tools",
 * - abandoned = "The ingredient will be added to the storage because something went wrong while using the tools"
 * - done = "The ingredient went through the tools successfully"
 */
export enum IngredientState {
    new = "new",
    takenFromTheStorage = "taken from the storage",
    inProgress = "in progress",
    abandoned = "abandoned",
    done = "done",
}

/**
 * Different statuses for the order:
 * - new = "new",
 * - abandoned = "abandoned",
 * - expired = "expired",
 * - done = "done"
 */
export enum OrderStatusEnum{
    new = "new",
    inProgress = "in progress",
    abandoned = "abandoned",
    expired = "expired",
    done = "done"
}

/**
 * Different states for the chef:
 * - idle = "idle",
 * - searching = "searching",
 * - busy = "busy",
 * - expired = "expired"
 */
export enum ChefStateEnum{
    idle = "idle",
    searching = "searching",
    busy = "busy",
    expired = "expired",
}

/**
 * Different states for the product:
 * - new = "new",
 * - inProgress = "in progress",
 * - incomplete = "incomplete",
 * - abandoned = "abandoned",
 * - done = "done"
 */
export enum ProductStateEnum{
    new = "new",
    inProgress = "in progress",
    incomplete = "incomplete",
    abandoned = "abandoned",
    done = "done",
}
