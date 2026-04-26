import { monitoringMethods } from "../../monitor/monitor";
import { ICompletedOrderQueueStats } from "../interfaces/interfaces";
import { OrderQueue } from "./OrderQueue";

export class CompletedOrderQueue extends OrderQueue{
    static nrOfCompletedOrders: number = 0
    static nrOfAbandonedOrders: number = 0;

    constructor(){
        super();
        monitoringMethods.set(CompletedOrderQueue.name, this.getStats)
    }

    /**
     * @returns an object containing the values of the members that monitor statistics
     */
    getStats(): ICompletedOrderQueueStats{
        return {
            nrOfCompletedOrders: CompletedOrderQueue.nrOfCompletedOrders,
            nrOfAbandonedOrders: CompletedOrderQueue.nrOfAbandonedOrders,
        }
    }
}