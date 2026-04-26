import { AcquirererBank, Bank, IssuerBank } from "../bank";
import { BANK_ACQUIRERER, BANK_ISSUER, consoleLogGreen, EMPTY_STRING, ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE, ERR_BANK_NOT_FOUND_IN_GLOBAL_MAP, ERR_TRANSACTION_NOT_CANCELLED, ERR_TRANSACTION_NOT_CANCELLED_OR_DENIED } from "../const";
import { TransactionStatuses } from "../enums";
import { newOperationResult } from "../helpers";
import { Identifiable } from "../identifiable";
import { GlobalIssuerBanksMap, GlobalAcquirererBanksMap } from "../scripts";
import { Transaction } from "../transaction";
import { BankType, BillType, OperationResult } from "../types";
import { INetwork } from "./networkInterface";

/**
 * Singleton Network class.
 */
export class Network extends Identifiable implements INetwork {
    /**
     * Singleton Network instance.
     */
    static instance: Network;

    /**
     * Creates instance of singleton Network class.
     */
    private static createInstance(): void {
        Network.instance = new Network();
    }

    /**
     * Gets the singleton Network class instance.
     */
    public static getInstance(): Network {
        if (!Network.instance) {
            this.createInstance();

            return Network.instance;
        }

        return Network.instance;
    }

    protected constructor() {
        super();
    }

    /**
     * Routes transaction to the issuer bank of Card or PoS.
     *
     * @param transactionWithHashedCardData - Transaction to route.
     * @param bankType - Type of bank to which to route (ISSUER or ACQUIRERER).
     * 
     * @returns The routed Bank.
     */
    public routing(transaction: Transaction, bankType: BankType): Bank {
        // get hashed id on the Transaction based on the type of Bank
        const hashedIssuerId = bankType === BANK_ISSUER ? transaction.getPayeeAccount().issuerId : transaction.getTargetAccount().issuerId;

        if (bankType === BANK_ACQUIRERER) { // Acquirerer Bank
            return (this.getAssociatedBank(hashedIssuerId, bankType) as AcquirererBank);
        }

        // Issuer Bank
        return (this.getAssociatedBank(hashedIssuerId, bankType) as IssuerBank);
    }

    /**
     * Transfers an approved transaction to the Acquirerer Bank to add it to its new transactions list.
     * 
     * @param transaction - Transaction to transfer.
     *
     * @returns Operation result with boolean indicating success or failure of transfer operation and message.
     */
    public async transferNewTransactionToAcquirerer(transaction: Transaction): Promise<OperationResult> {
        // get Acquirerer Bank by routing
        const acquirererBank = this.routing(transaction, BANK_ACQUIRERER);
        const hashedPoSId = transaction.getTargetAccount().id;

        // Acquirerer Bank updates account's new transactions
        const updateAccountResult = await acquirererBank.addTransactionToNewTransactionsList(hashedPoSId, transaction);

        if (!updateAccountResult.result) {  // update account by Acquirerer Bank failed
            return newOperationResult(false, updateAccountResult.message);
        }

        console.log(consoleLogGreen, "\tAcquirerer bank successfully updated account's new transactions list.");

        return newOperationResult(true, EMPTY_STRING);
    }

    /**
     * Transfers a failed transaction to the Acquirerer Bank to update new transactions list.
     * 
     * @param failedTransaction - Failed transaction to transfer.
     *
     * @returns Boolean indicating success or failure of transfer operation.
     */
    public async transferFailedTransactionToAcquirerer(failedTransaction: Transaction): Promise<OperationResult> {
        return this.transferFailedTransactionToBank(failedTransaction, BANK_ACQUIRERER);
    }

    /**
     * Transfers a failed transaction to the Issuer Bank to update enw transactions list.
     * 
     * @param failedTransaction - Failed transaction to transfer.
     *
     * @returns Boolean indicating success or failure of transfer operation.
     */
    public async transferFailedTransactionToIssuer(failedTransaction: Transaction): Promise<OperationResult> {
        return this.transferFailedTransactionToBank(failedTransaction, BANK_ISSUER);
    }

    /**
     * Transfers a failed transaction to a Bank to update new transactions list of the Account.
     * Removes old approved transaction from the list and re-adds the denied / cancelled one.
     * 
     * @param failedTransaction - Failed (denied or cancelled) transaction to transfer.
     * @param bankType - Type of the Bank to transfer to (ISSUER or ACQUIRERER).
     *
     * @returns Boolean indicating success or failure of transfer operation.
     */
    private async transferFailedTransactionToBank(failedTransaction: Transaction, bankType: BankType): Promise<OperationResult> {
        // get Bank by routing
        const bank = this.routing(failedTransaction, bankType);
        let hashedAccountId: string;

        if (bankType === BANK_ISSUER) { // Issuer Bank
            hashedAccountId = failedTransaction.getPayeeAccount().id;   // Card hashed id
        } else {    // Acquirerer Bank
            hashedAccountId = failedTransaction.getTargetAccount().id;  // PoS hashed id
        }

        // remove the Transaction from the account transactions list
        let updateAccountResult = await bank.removeAccountTransaction(hashedAccountId, failedTransaction);

        if (!updateAccountResult.result) {  // update account by Bank failed
            if (updateAccountResult.message !== ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE) {   // old Transaction was not yet added
                return newOperationResult(false, updateAccountResult.message);
            }
        }

        // then re-add it with the status field updated ('cancelled' or 'denied')
        updateAccountResult = await bank.addTransactionToNewTransactionsList(hashedAccountId, failedTransaction);
        if (!updateAccountResult.result) {  // update account by Bank failed
            return newOperationResult(false, updateAccountResult.message);
        }

        console.log(consoleLogGreen, "\tBank successfully updated account's new transactions list with failed transaction.");

        return newOperationResult(true, EMPTY_STRING);
    }

    /**
     * Transfers a Customer cancelled transaction to Issuer and Acquirerer Banks of the Accounts on the transaction.
     * The Banks add the transaction to their new transactions list.
     * Issuer Bank emits Bill for the cancelled transaction.
     * 
     * To be called if the Customer cancels a transaction before it reaches the Issuer authorization step.
     * 
     * @param cancelledTransaction - Cancelled transaction to transfers.
     *
     * @returns Boolean indicating success or failure of transfer operation.
     */
    public async transferCancelledTransactionToBanks(cancelledTransaction: Transaction): Promise<BillType> {
        // check Transaction is cancelled
        if (!(cancelledTransaction.getStatus() === TransactionStatuses.cancelled)) {
            throw new Error(ERR_TRANSACTION_NOT_CANCELLED);
        }

        // transfer cancelled transaction to Issuer
        const issuerBank = (this.routing(cancelledTransaction, BANK_ISSUER) as IssuerBank);
        const hashedCardId = cancelledTransaction.getPayeeAccount().id;

        const issuerAddTransactionResult = await issuerBank.addTransactionToNewTransactionsList(hashedCardId, cancelledTransaction);

        if (!issuerAddTransactionResult.result) {   // Issuer Account update failure
            throw new Error(issuerAddTransactionResult.message);
        }

        // transfer cancelled transaction to Acquirerer
        const acquirererBank = (this.routing(cancelledTransaction, BANK_ACQUIRERER) as AcquirererBank);
        const hashedPoSId = cancelledTransaction.getPayeeAccount().id;

        const acquirererAddTransactionResult = await acquirererBank.addTransactionToNewTransactionsList(hashedPoSId, cancelledTransaction);

        if (!acquirererAddTransactionResult.result) {   // Acquirerer Account update failure
            throw new Error(acquirererAddTransactionResult.message);
        }

        // Issuer Bank emits bill for cancelled transaction
        const bill: BillType = this.transferFailedTransactionForIssuerBill(cancelledTransaction);

        return bill;
    }

    /**
     * Transfers failed transaction to Issuer Bank for it to emit bill.
     * 
     * @param failedTransaction - The canceled transaction.
     * 
     * @returns The emitted bill for the failed transaction.
     */
    public transferFailedTransactionForIssuerBill(failedTransaction: Transaction): BillType {
        // check Transaction is cancelled or denied
        if (!((failedTransaction.getStatus() === TransactionStatuses.cancelled) || (failedTransaction.getStatus() === TransactionStatuses.denied))) {
            throw new Error(ERR_TRANSACTION_NOT_CANCELLED_OR_DENIED);
        }
        // transfer failed transaction to issuer
        const issuerBank = (this.routing(failedTransaction, BANK_ISSUER) as IssuerBank);

        // issuer bank emits bill for cancelled transaction
        const bill: BillType = issuerBank.emitBill(failedTransaction);

        return bill;
    }

    /**
     * Gets corresponding Global Bank Map local db based on the bank type.
     * 
     * @param bankType - The type of bank: acquirerer OR issuer.
     *
     * @returns Boolean indicating success or failure of transfer operation.
     */
    private getGlobalBankMap(bankType: BankType) {
        return bankType === BANK_ISSUER ? GlobalIssuerBanksMap : GlobalAcquirererBanksMap;
    }

    /**
     * Gets associated bank with the given Id from the Global Bank Map local instances db.
     *
     * @param issuerId - Id of the issuer bank.
     * @param bankType - Type of the issuer bank: acquirerer or issuer.
     * 
     * @returns Issuer bank instance or undefined if it doesnt find issuer bank id in the GlobalBankMap.
     */
    private getAssociatedBank(issuerId: string, bankType: BankType): IssuerBank | AcquirererBank {
        const globalBankMap = this.getGlobalBankMap(bankType);

        const associatedBankInstance = globalBankMap.get(issuerId);

        if (!associatedBankInstance) {
            throw new Error(ERR_BANK_NOT_FOUND_IN_GLOBAL_MAP);
        }

        return associatedBankInstance;
    }
}