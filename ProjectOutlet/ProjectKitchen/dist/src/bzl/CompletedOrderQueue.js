"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompletedOrderQueue = void 0;
const monitor_1 = require("../../monitor/monitor");
const OrderQueue_1 = require("./OrderQueue");
class CompletedOrderQueue extends OrderQueue_1.OrderQueue {
    static nrOfCompletedOrders = 0;
    static nrOfAbandonedOrders = 0;
    constructor() {
        super();
        monitor_1.monitoringMethods.set(CompletedOrderQueue.name, this.getStats);
    }
    /**
     * @returns an object containing the values of the members that monitor statistics
     */
    getStats() {
        return {
            nrOfCompletedOrders: CompletedOrderQueue.nrOfCompletedOrders,
            nrOfAbandonedOrders: CompletedOrderQueue.nrOfAbandonedOrders,
        };
    }
}
exports.CompletedOrderQueue = CompletedOrderQueue;
