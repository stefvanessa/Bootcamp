"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductStateEnum = exports.ChefStateEnum = exports.OrderStatusEnum = exports.IngredientState = exports.IngredientVariations = exports.StorageVariations = exports.ToolType = exports.ToolVariations = exports.ActionType = exports.StorageStatus = exports.ToolStatus = void 0;
/**
 * Status of tools:
 * - idle = "IDLE" -> the tool is currently not in use and available
 * - working = "WORKING" -> the tool is currently in use and not available
 */
var ToolStatus;
(function (ToolStatus) {
    ToolStatus["idle"] = "IDLE";
    ToolStatus["working"] = "WORKING";
})(ToolStatus || (exports.ToolStatus = ToolStatus = {}));
/**
 * Status of storage:
 * - available = "AVAILABLE" -> the tool is currently not refilling and can be accessed
 * - refilling = "REFILLING" -> the tool is currently refilling and cannot be accessed
 */
var StorageStatus;
(function (StorageStatus) {
    StorageStatus["available"] = "AVAILABLE";
    StorageStatus["refilling"] = "REFILLING";
})(StorageStatus || (exports.StorageStatus = StorageStatus = {}));
/**
 * Action type of blocking tools:
 * - idle = "NO ACTION" -> the tool is currently not in use and available
 * - fry = "TOOL IS FRYING USING THE GRILL" -> the tool is currently frying using the stove
 * - grill = "TOOL IS GRILLING USING THE GRILL" -> the tool is currently grilling using the grill
 */
var ActionType;
(function (ActionType) {
    ActionType["idle"] = "NO ACTION";
    ActionType["fry"] = "TOOL IS FRYING USING THE STOVE";
    ActionType["grill"] = "TOOL IS GRILLING USING THE GRILL";
})(ActionType || (exports.ActionType = ActionType = {}));
/**
 * Variations of tools:
 * - slicer = "Non-Blocking tool used for slicing raw ingredients"
 * - mixer = "Non-Blocking tool used for mixing raw ingredients"
 * - stove = "Blocking tool used for frying meat"
 * - grill = "Blocking tool used for grilling meat"
 * - none = "None"
 */
var ToolVariations;
(function (ToolVariations) {
    ToolVariations["slicer"] = "Slicer";
    ToolVariations["mixer"] = "Mixer";
    ToolVariations["stove"] = "Stove";
    ToolVariations["grill"] = "Grill";
    ToolVariations["none"] = "None";
})(ToolVariations || (exports.ToolVariations = ToolVariations = {}));
/**
 * Types of tools:
 * - nonBlocking = "Non-Blocking tool",
 * - blocking = "Blocking tool"
 */
var ToolType;
(function (ToolType) {
    ToolType["nonBlocking"] = "Non-Blocking tool";
    ToolType["blocking"] = "Blocking tool";
})(ToolType || (exports.ToolType = ToolType = {}));
/**
 * Types of storages:
 * - raw = "Storage for raw ingredients"
 * - meat = "Storage for meat"
 */
var StorageVariations;
(function (StorageVariations) {
    StorageVariations["raw"] = "Storage for raw ingredients";
    StorageVariations["meat"] = "Storage for meat";
})(StorageVariations || (exports.StorageVariations = StorageVariations = {}));
/**
 * Types of ingredients:
 * - raw = "Raw ingredients"
 * - meat = "Meat"
 */
var IngredientVariations;
(function (IngredientVariations) {
    IngredientVariations["raw"] = "Raw";
    IngredientVariations["meat"] = "Meat";
})(IngredientVariations || (exports.IngredientVariations = IngredientVariations = {}));
/**
 * Different states for the ingredients:
 * - new = "The ingredient was just taken from the recipe",
 * - takenFromTheStorage = "The ingredient was taken from storage"
 * - inProgress = "The ingredient is used added in the tools",
 * - abandoned = "The ingredient will be added to the storage because something went wrong while using the tools"
 * - done = "The ingredient went through the tools successfully"
 */
var IngredientState;
(function (IngredientState) {
    IngredientState["new"] = "new";
    IngredientState["takenFromTheStorage"] = "taken from the storage";
    IngredientState["inProgress"] = "in progress";
    IngredientState["abandoned"] = "abandoned";
    IngredientState["done"] = "done";
})(IngredientState || (exports.IngredientState = IngredientState = {}));
/**
 * Different statuses for the order:
 * - new = "new",
 * - abandoned = "abandoned",
 * - expired = "expired",
 * - done = "done"
 */
var OrderStatusEnum;
(function (OrderStatusEnum) {
    OrderStatusEnum["new"] = "new";
    OrderStatusEnum["inProgress"] = "in progress";
    OrderStatusEnum["abandoned"] = "abandoned";
    OrderStatusEnum["expired"] = "expired";
    OrderStatusEnum["done"] = "done";
})(OrderStatusEnum || (exports.OrderStatusEnum = OrderStatusEnum = {}));
/**
 * Different states for the chef:
 * - idle = "idle",
 * - searching = "searching",
 * - busy = "busy",
 * - expired = "expired"
 */
var ChefStateEnum;
(function (ChefStateEnum) {
    ChefStateEnum["idle"] = "idle";
    ChefStateEnum["searching"] = "searching";
    ChefStateEnum["busy"] = "busy";
    ChefStateEnum["expired"] = "expired";
})(ChefStateEnum || (exports.ChefStateEnum = ChefStateEnum = {}));
/**
 * Different states for the product:
 * - new = "new",
 * - inProgress = "in progress",
 * - incomplete = "incomplete",
 * - abandoned = "abandoned",
 * - done = "done"
 */
var ProductStateEnum;
(function (ProductStateEnum) {
    ProductStateEnum["new"] = "new";
    ProductStateEnum["inProgress"] = "in progress";
    ProductStateEnum["incomplete"] = "incomplete";
    ProductStateEnum["abandoned"] = "abandoned";
    ProductStateEnum["done"] = "done";
})(ProductStateEnum || (exports.ProductStateEnum = ProductStateEnum = {}));
