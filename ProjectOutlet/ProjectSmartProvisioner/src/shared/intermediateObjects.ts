import { Order } from "../Order/OrderType";
import { ProviderOrder } from "../Provider/ProviderTypes";
import { StorageNotification } from "../Storage/StorageTypes";

/** Shared queue through which Storage units push shortage notifications to be processed by Dispatch. */
export const notificationQueue: StorageNotification[] = [];

/** Shared queue through which Dispatch pushes created orders to be picked up by the OrderQueue. */
export const ordersToEnqueue: Order[] = [];

/** Shared queue through which Provider units push deliveries to be received by StorageHandler. */
export const ordersFromProviders: ProviderOrder[] = []
/**/
export const EVAL_ZERO: number = 0;

/**
 * Wrapper around a Set of active order IDs.
 * Used by Dispatch to register new orders and by StorageHandler to verify incoming deliveries.
 * An order is considered active from the moment Dispatch creates it until StorageHandler marks it completed,
 * or GoFor cleans it up as cancelled.
 */
export const activeOrders: Set<string> = new Set();

/**
 * Handles the state of activeOrders set
 */
export const activeOrdersHandler = {
  has(id: string) {
    return activeOrders.has(id)
  },

  add(id: string) {
    activeOrders.add(id);
  },

  delete(id: string) {
    activeOrders.delete(id);
  }
}

/**Used only for testing */
export const clearActiveOrders = () => {
  activeOrders.clear();
}

/**Used to display all active orders */
export const seeAllActives = () => {
  for (let id of Object.values(activeOrders))
    console.log(id);
}