import chalk from "chalk";
import { consoleLogCyan, ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE } from "../const";
import { Identifiable } from "../identifiable";
import { Transaction } from "../transaction";
import { BankConstructorInfo } from "../types";
import { AcquirererBank } from "./acquirererBank";
import { IssuerBank } from "./issuerBank";

/**
 * Mixed Type Bank class parent that contains an Issuer Bank instance and an Acquirerer Bank instance.
 * Transactions done between Accounts of these instances are Instant.
 */
export class MixedTypeBank extends Identifiable {
    // Issuer instance of the Mixed Bank
    private issuerInstance: IssuerBank;
    // Acquirerer instance of the Mixed Bank
    private acquirererInstance: AcquirererBank;

    constructor(bankConstructorInfo: BankConstructorInfo) {
        super();

        this.issuerInstance = new IssuerBank(bankConstructorInfo, this.getId(), this);
        this.acquirererInstance = new AcquirererBank(bankConstructorInfo, this.getId(), this);
    }

    /**
     * 
     * @returns The Issuer Bank instance of the Bank.
     */
    public getIssuerInstance(): IssuerBank {
        return this.issuerInstance;
    }

    /**
     * 
     * @returns The Acquirerer Bank instance of the Bank.
     */
    public getAcquirererInstance(): AcquirererBank {
        return this.acquirererInstance;
    }

    /**
     * Processes an instant transaction.
     * Updates the approved transactions list of the Card and PoS accounts.
     * Acquirerer instance receives funds.
     * 
     * @param transaction - Instant transaction to process.
     * 
     * @returns Promise with void value.
     * 
     */
    public async processInstantTransaction(transaction: Transaction): Promise<void> {
        // console.log(consoleLogCyan, "[>] Mixed Type Bank " + this.getIssuerInstance().getName() + " transferring funds of INSTANT transaction ...");
        console.log(chalk.cyan("[>] Mixed Type Bank " + this.getIssuerInstance().getName() + " transferring funds of ") + chalk.bold.yellow.bgBlack("INSTANT") + chalk.cyan(" transaction ..."));
        // get Transaction amount
        const transactionAmount = transaction.getAmount();

        // add Transaction to Customer and Outlet accounts
        await this.addTransactionToInstancesNewTransactions(transaction);

        // get Acquirerer instance
        const acquirererInstance = this.getAcquirererInstance();
        // send funds to Acquirerer instance
        await acquirererInstance.receiveFunds(transactionAmount, this);

        // console.log(consoleLogGreen, "[>] Transferred funds of INSTANT transaction.\n");
        console.log(chalk.green("[>] Transferred funds of ") + chalk.bold.yellow.bgBlack("INSTANT") + chalk.green(" transaction.\n"));
    }

    /**
     * Adds a transaction to the new transactions list of the Acquirerer and Issuer Banks Accounts.
     * 
     * @param transaction - Transaction to add.
     * 
     * @returns Promise with void value.
     */
    private async addTransactionToInstancesNewTransactions(transaction: Transaction): Promise<void> {
        // get Issuer instance
        const issuerInstance = this.getIssuerInstance();
        // get Acquirerer instance
        const acquirererInstance = this.getAcquirererInstance();

        // update Banks' new transactions
        const hashedCardId = transaction.getPayeeAccount().id;
        const hashedPoSId = transaction.getTargetAccount().id;

        // issuer instance new transactions update
        const updateIssuerAccountResult = await issuerInstance.addTransactionToNewTransactionsList(hashedCardId, transaction);
        if (!updateIssuerAccountResult.result) {    // issuer transactions list update failed
            throw new Error(updateIssuerAccountResult.message);
        }
        // acquirerer instance new transactions update
        const updateAcquirererAccountResult = await acquirererInstance.addTransactionToNewTransactionsList(hashedPoSId, transaction);
        if (!updateAcquirererAccountResult.result) {    // acquirerer transactions list update failed
            throw new Error(updateAcquirererAccountResult.message);
        }
    }

    /**
     * Does rollback for cancelled transaction.
     * 
     * 1) Refunds transaction amount - Acquirerer Bank decrements funds.
     * 2) Removes transaction from approved transactions list of Acquirerer and Issuer Banks ACcounts.
     * 
     * @param transaction - Cancelled transaction.
     * 
     * @returns Promise with void value.
     */
    public async doRollbackForCancelledTransaction(transaction: Transaction): Promise<void> {
        // remove old Transaction and add failed one to accounts list
        await this.doRollbackForFailedTransaction(transaction);

        // get Transaction amount
        const transactionAmount = transaction.getAmount();

        // get Acquirerer instance
        const acquirererInstance = this.getAcquirererInstance();

        // receive funds from Acquirerer instance
        await acquirererInstance.returnFunds(transactionAmount, this);
    }

    /**
     * Does rollback for failed transaction (cancelled or denied).
     * Removes Transaction from approved transactions list of Acquirerer and Issuer Banks Accounts.
     * 
     * @param failedTransaction - Failed transaction.
     * 
     * @returns Promise with void value.
     */
    public async doRollbackForFailedTransaction(failedTransaction: Transaction): Promise<void> {
        console.log(consoleLogCyan, "\t[>] Mixed Type Bank " + this.getIssuerInstance().getName() + " adding failed transaction to accounts...");

        // remove old Transaction
        await this.removeFailedTransactionFromInstancesNewTransactions(failedTransaction);
        // re-add new cancelled transaction
        await this.addTransactionToInstancesNewTransactions(failedTransaction);

        console.log(consoleLogCyan, "\t[>] Mixed Type Bank " + this.getIssuerInstance().getName() + " added failed transaction to accounts.");
    }

    /**
     * Removes a transaction from the new transactions list of the Acquirerer and Issuer Banks.
     * @param transaction - Transaction to remove.
     */
    private async removeFailedTransactionFromInstancesNewTransactions(transaction: Transaction) {
        // get Issuer instance
        const issuerInstance = this.getIssuerInstance();
        // get Acquirerer instance
        const acquirererInstance = this.getAcquirererInstance();

        // update Banks' new transactions
        const hashedCardId = transaction.getPayeeAccount().id;
        const hashedPoSId = transaction.getTargetAccount().id;

        // issuer instance new transactions update
        const updateIssuerAccountResult = await issuerInstance.removeAccountTransaction(hashedCardId, transaction);
        if (!updateIssuerAccountResult.result) {    // issuer transactions list update failure
            if (updateIssuerAccountResult.message !== ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE) {   // old transaction was not yet added
                throw new Error(updateIssuerAccountResult.message);
            }
        }
        // acquirerer instance new transactions update
        const updateAcquirererAccountResult = await acquirererInstance.removeAccountTransaction(hashedPoSId, transaction);
        if (!updateAcquirererAccountResult.result) {    // acquirerer transactions list update failure
            if (updateAcquirererAccountResult.message !== ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE) {   // old transaction was not yet added
                throw new Error(updateAcquirererAccountResult.message);
            }
        }
    }
}