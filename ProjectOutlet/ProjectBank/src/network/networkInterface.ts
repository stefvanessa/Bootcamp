import { Bank } from "../bank";
import { Transaction } from "../transaction";
import { BankType } from "../types";

/**
 * Network interface.
 * Network must have a routing method to route a Transaction to a Bank based on the Bank Type.
 */
export interface INetwork {
    routing(transaction: Transaction, bankType: BankType): Bank
}