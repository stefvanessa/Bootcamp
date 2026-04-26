import chalk from "chalk";
import { AcquirererBank } from "../bank";
import { Card } from "../card";
import { BANK_ACQUIRERER, consoleLogCyan, consoleLogGreen, consoleLogRed, ERR_CUSTOMER_CANCELLED_TRANSACTION, ERR_OUTLET_POS_NOT_INITIALIZED, ERR_POS_NOT_AVAILABLE, NUMBER_CUSTOMERS_THAT_CANCELLED, NUMBER_HAPPY_CUSTOMERS, NUMBER_SAD_CUSTOMERS, OUTLET_ACCOUNT_FUNDS } from "../const";
import { MonitorableClass, TransactionStatuses } from "../enums";
import { HashManager } from "../hashManager";
import { getNetworkRoutingTransaction } from "../helpers/transaction";
import { Monitorable } from "../monitor";
import { Network } from "../network";
import { PointOfSale } from "../pointOfSale";
import { Transaction } from "../transaction";
import { BillType, CancelSignalType, MonitorableStatistics } from "../types";

/**
 * Outlet class to which payments are made, that has a PoS issued by an Acquirerer Bank.
 */
export class Outlet extends Monitorable {
    /**
     * Outlet's PoS issued by an Acquirerer Bank.
     */
    private PoS: PointOfSale | undefined;
    private name: string;

    /**
     * Network instance used for routing.
     */
    private network: Network;

    // monitor attributes
    private noHappyCustomers: number;
    private noSadCustomers: number;
    private noCustomersThatCancelled: number;

    constructor(name: string) {
        super();

        this.name = name;

        // get Network instance
        this.network = Network.getInstance();

        // initialize monitorable attributes
        this.noHappyCustomers = 0;
        this.noSadCustomers = 0;
        this.noCustomersThatCancelled = 0;

        this.monitorableClassName = MonitorableClass.outlet;
    }

    /**
     * Checks if the PoS is available to create Transactions.
     * A PoS is available if it is initialized and its status is 'available'.
     * 
     * @returns Void. Throws error if PoS is not available for operation.
     */
    private checkPoSAvailability(): void {
        if (!this.PoS) {    // pos not instantiated
            throw new Error(ERR_OUTLET_POS_NOT_INITIALIZED);
        }

        if (!this.PoS.isPoSAvailable()) {   // PoS not available
            throw new Error(ERR_POS_NOT_AVAILABLE);
        }
    }

    /**
     * Adds cancelled Transaction to Card and PoS accounts and obtains the Bill.
     * 
     * @param cancelledTransaction - The transaction that was cancelled.
     * 
     * @returns Promise with Bill for cancelled transaction.
     */
    private async obtainBillForCancelledTransaction(cancelledTransaction: Transaction): Promise<BillType> {
        console.log(consoleLogRed, ERR_CUSTOMER_CANCELLED_TRANSACTION);

        // set Transaction to cancelled
        cancelledTransaction.setStatus(TransactionStatuses.cancelled);

        // add Transaction to Customer Account in Issuer Bank and Outlet Account in Acquirerer Bank
        // and get Bill for cancelled transaction
        const cancelledTransactionBill = await this.network.transferCancelledTransactionToBanks(cancelledTransaction);

        // return bill for cancelled transaction 
        return cancelledTransactionBill;
    }

    /**
     * Starts payment flow.
     * PoS emits Transaction with Card, PoS and Order info.
     * Acquirerer Bank of PoS does Outlet authorization and continues payment flow.
     * 
     * If Customer cancels at this step, the Bill for the Cancelled Transaction is returned.
     *
     * @param card - Customer's card to pay with.
     * @param orderPrice - Price of order to pay.
     * 
     * @returns Promise with Bill resulted from payment.
     */
    public async pay(card: Card, orderPrice: number, cancelSignal?: CancelSignalType): Promise<BillType> {
        let posTransaction: Transaction;
        try {
            // check PoS is available
            this.checkPoSAvailability();    // throws error if PoS is not available

            // 1. get Transaction from PoS
            posTransaction = this.PoS!.startPayment(card, orderPrice);
            console.log(consoleLogGreen, "[>] Transaction obtained successfully from PoS.");
            console.log(chalk.underline.white.bgBlack("\t\tTransaction status: " + posTransaction.getStatus()));
            console.log("\n");

            // do PoS network routing to get Acquirerer Bank
            console.log(consoleLogCyan, "[>] Getting Acquirerer Bank from Network ...");
            const acquirererBankAssociatedToPos = this.network.routing(posTransaction, BANK_ACQUIRERER);

            console.log(consoleLogGreen, "\tAcquirerer Bank " + acquirererBankAssociatedToPos.getName() + " routed succesfully.");
            console.log(consoleLogCyan, "[>] Acquirerer Bank authorizes Outlet ...");

            if (cancelSignal && cancelSignal.aborted) { // Customer cancelled Transaction; return bill
                this.noCustomersThatCancelled += 1;
                return this.obtainBillForCancelledTransaction(posTransaction);
            }

            // 2. Acquirerer bank does Outlet authorization if Customer did not cancel operation
            const bill: BillType = await (acquirererBankAssociatedToPos as AcquirererBank).authorizeOutlet(posTransaction, this, cancelSignal);

            this.processBill(bill);
            return bill;
        } catch (e) {
            this.noSadCustomers += 1;
            throw (e);
        }
    }

    /**
     * Method used for monitoring to get the state of the Customer based on the status of the Transaction on the Bill.
     * Increments the number of happy or sad Customers that left the Outlet.
     * 
     * @returns Void.
     */
    private processBill(bill: BillType): void {
        const parsedTransaction = JSON.parse(bill.transaction);

        if (parsedTransaction.status === TransactionStatuses.approved) {
            this.noHappyCustomers += 1;
        } else if (parsedTransaction.status === TransactionStatuses.cancelled) {
            this.noCustomersThatCancelled += 1;
        } else {
            this.noSadCustomers += 1;
        }
    }

    /**
     * Gets the funds in the Account created by the Acquirerer Bank.
     */
    private async getAccountFunds() {
        // get Outlet PoS
        const outletPoS = this.getPoS();
        // get PoS hashed id
        const outletPoSIssuerId = outletPoS.getIssuerId();
        const hashManager = HashManager.getInstance();
        const hashedBankId = hashManager.hashEntry(outletPoSIssuerId);
        // route Bank with Network
        const networkRoutingTransaction = getNetworkRoutingTransaction(hashedBankId, BANK_ACQUIRERER);
        const posAcquirererBank = this.network.routing(networkRoutingTransaction, BANK_ACQUIRERER);
        // get PoS Account funds
        const posAccountFunds = await posAcquirererBank.getAccountFunds(outletPoS);

        return posAccountFunds;
    }

    /**
     * Method to get class relevant statistics.
     * 
     * @returns Issuer Bank statistics object.
     */
    protected async getStatistics(): Promise<MonitorableStatistics> {
        const funds = await this.getAccountFunds();

        return {
            [OUTLET_ACCOUNT_FUNDS]: funds,
            [NUMBER_HAPPY_CUSTOMERS]: this.noHappyCustomers + "/" + (this.noHappyCustomers + this.noSadCustomers + this.noCustomersThatCancelled),
            [NUMBER_SAD_CUSTOMERS]: this.noSadCustomers + "/" + (this.noHappyCustomers + this.noSadCustomers + this.noCustomersThatCancelled),
            [NUMBER_CUSTOMERS_THAT_CANCELLED]: this.noCustomersThatCancelled + "/" + (this.noHappyCustomers + this.noSadCustomers + this.noCustomersThatCancelled),
        };
    }

    public getName() {
        return this.name;
    }

    /**
     * Gets Outlet's PoS.
     * If Outlet's PoS is not set, an error is thrown.
     * 
     * @returns Outlet's PoS.
     */
    public getPoS() {
        if (!this.PoS) {    // Outlet PoS not initialized
            throw new Error(ERR_OUTLET_POS_NOT_INITIALIZED);
        }

        return this.PoS;
    }

    public setPoS(PoS: PointOfSale): void {
        this.PoS = PoS;
    }
}