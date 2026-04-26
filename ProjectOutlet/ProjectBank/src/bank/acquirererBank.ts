import chalk from "chalk";
import { Bank, IssuerBank } from ".";
import { Account } from "../account";
import { ACQUIRERER_OP_TYPE_RECEIVE, ACQUIRERER_OP_TYPE_RETURN, BANK_ACQUIRERER, BANK_CURRENT_FUNDS, BANK_INITIAL_FUNDS, BANK_ISSUER, BANK_STATE, BUFFER_FUNDS_IN_TRANSFOND, consoleLogCyan, consoleLogGreen, consoleLogRed, EMPTY_STATISTIC, ERR_ACQUIRERER_BANK_AUTHORIZATION_FAILURE, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER, ERR_CUSTOMER_CANCELLED_TRANSACTION, ERR_INVALID_VALUE, ERR_POS_NOT_ISSUED_BY_BANK, FUNDS_RECEIVED_FROM_TRANSFOND, FUNDS_SENT_TO_TRANSFOND, INITIAL_BUFFER_FUNDS_IN_TRANSFOND, NUMBER_ACCOUNTS_CREATED, NUMBER_TOTAL_APPROVED_INSTANT_TRANSACTIONS, NUMBER_TOTAL_APPROVED_NORMAL_TRANSACTIONS, NUMBER_TOTAL_APPROVED_TRANSACTIONS, NUMBER_TOTAL_CANCELLED_TRANSACTIONS, NUMBER_TOTAL_DENIED_TRANSACTIONS, NUMBER_TOTAL_DENIED_TRANSACTIONS_BANK_ERROR, NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_AVAILABLE, NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_ISSUED_BY_BANK, NUMBER_TOTAL_DENIED_TRANSACTIONS_CUSTOMER_INSUFFICIENT_FUNDS, NUMBER_TOTAL_DENIED_TRANSACTIONS_MAX_TRANSFER_EXCEEDED, NUMBER_TOTAL_TRANSACTIONS, NUMBER_TRANSFOND_EOD, POS_ACCOUNT_INITIAL_FUNDS, POS_ALREADY_ISSUED, TOTAL_PRICE_AMOUNT_APPROVED_INSTANT_TRANSACTIONS, TOTAL_PRICE_AMOUNT_APPROVED_NORMAL_TRANSACTIONS, TRANSACTION_INSTANT } from "../const";
import { BankStates, TransactionStatuses } from "../enums";
import { HashManager } from "../hashManager";
import { Outlet } from "../mocks";
import { PointOfSale } from "../pointOfSale";
import { BANK_TRANSFOND_INITIAL_BUFFER_FUNDS } from "../scripts";
import { Transaction } from "../transaction";
import { AccountDataType, AcquirererModifyFundsOpType, BankConstructorInfo, BillType, CancelSignalType, MonitorableStatistics } from "../types";
import { MixedTypeBank } from "./mixedTypeBank";


/**
 * AcquirererBank class that manages Accounts for Outlets and authorizes Outlets.
 */
export class AcquirererBank extends Bank {
    constructor(bankInfo: BankConstructorInfo, id?: string, mixedTypeBankParent?: MixedTypeBank) {
        super(bankInfo, BANK_ACQUIRERER, id, mixedTypeBankParent);
    }

    /**
     * Creates a new Outlet Account and issues the Outlet a PoS.
     * 
     * @param outlet - Outlet to create account for.
     *
     * @returns Promise with void value.
     */
    public async createPoSAccount(outlet: Outlet): Promise<void> {
        try {
            const outletPoS = outlet.getPoS();  // check if Outlet already has PoS issued

            console.log(POS_ALREADY_ISSUED);
        } catch (e) {   // outlet does not have PoS issued
            // create new PoS
            const newOutletPoS = new PointOfSale();
            newOutletPoS.setIssuerId(this.getId());

            // issue the new oS to the outlet
            this.issuePoS(outlet, newOutletPoS);

            try {// add PoS data in Bank's data file
                const addAccountResult = await this.addAccountData(newOutletPoS);

                if (!addAccountResult.result) { // error adding pos data to Bank file
                    this.setBankState(BankStates.outOfService);
                    console.log(consoleLogRed, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
                    throw new Error(addAccountResult.message);
                }

                // increment created accounts counter
                this.noTotalAccountsCreated += 1;
            } catch (e) {
                console.log(consoleLogRed, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
            }
        }
    }

    /**
     * Issues a PointOfSale instance to an Outlet.
     * 
     * @param outlet - Outlet to issue PoS to.
     * @param PoS - PoS to issue to Outlet.
     *
     * @returns Void.
     */
    private issuePoS(outlet: Outlet, PoS: PointOfSale): void {
        PoS.setIssuerId(this.getId());
        outlet.setPoS(PoS);
    }

    /**
     * Authorizes the Outlet by its Id and starts the authorization flow.
     * First method to call in the authorization flow.
     * 
     * @param transaction - Current Transaction in authorization flow.
     * @param outletId - Id of Outlet which asks for the transaction authorization.
     * @param cancelSignal - Optional parameter used to check if Customer has cancelled payment while in progress.
     *
     * @returns Promise with the received Bill from the Issuer Bank when auth flow is done.
     */
    public async authorizeOutlet(transaction: Transaction, outlet: Outlet, cancelSignal?: CancelSignalType): Promise<BillType> {
        try {
            // check Bank is not out of service
            this.checkBankIsOperational();

            // update Transaction status
            transaction.setStatus(TransactionStatuses.processing);

            // authorize outlet
            const authResult = this.authorize(outlet);

            if (!authResult) {  // outlet authorization failure
                throw new Error(ERR_ACQUIRERER_BANK_AUTHORIZATION_FAILURE + " - " + ERR_POS_NOT_ISSUED_BY_BANK);
            }

            console.log(consoleLogGreen, "\tAcquirerer Bank " + this.getName() + " authorized Outlet succesfully.");
            console.log(chalk.underline.white.bgBlack("\t\tTransaction status: " + transaction.getStatus() + "\n"));

            if (cancelSignal && cancelSignal.aborted) { // Customer cancelled
                // increment total number of cancelled transactions
                this.noTotalCancelledTransactions += 1;

                throw new Error(ERR_CUSTOMER_CANCELLED_TRANSACTION);
            }

            // Customer did not cancel; continue auth flow by forwarding Transaction to Issuer Bank
            const bill: BillType = await this.forwardTransactionToIssuerBank(transaction, cancelSignal);

            return bill;
        } catch (e) {
            // obtain bill for failed transaction (cancelled or denied)
            const bill: BillType = await this.handleAuthorizeOutletFailure((e as Error), transaction);

            return bill;
        } finally {
            // increment total number of transactions
            this.noTotalTransactions += 1;
        }
    }

    /**
     * Increments PoS Account funds after an approved transation.
     */
    private async incrementAccountFundsForApprovedTransaction(transaction: Transaction): Promise<void> {
        const incrementAccountFundsResult = await this.incrementAccountFunds(transaction.getAmount(), transaction.getTargetAccount().id);

        if (!incrementAccountFundsResult.result) {
            throw new Error(incrementAccountFundsResult.message);
        }
    }

    /**
     * Sets the Transaction status either to cancelled or denied, depending on the error, 
     * adds transaction to Banks list and emits bill for the cancelled transaction.
     * 
     * @param failedTransaction - The failed transaction.
     * 
     * @returns Promise with bill for failed transaction.
     */
    private async handleAuthorizeOutletFailure(e: Error, failedTransaction: Transaction): Promise<BillType> {
        if ((e as Error).message === ERR_CUSTOMER_CANCELLED_TRANSACTION) {  // cancelled transaction
            // set Transaction to cancelled
            failedTransaction.setStatus(TransactionStatuses.cancelled);
            console.log(chalk.underline.white.bgBlack('\t\tTransaction status: cancelled'));
        } else {    // denied transaction
            // set Transaction to denied
            failedTransaction.setStatus(TransactionStatuses.denied);
            console.log(chalk.underline.white.bgBlack('\t\tTransaction status: denied'));

            // increment total number of denied transactions
            this.noTotalDeniedTransactions += 1;
        }

        // add Transaction to transactions list
        const hashedPoSId = failedTransaction.getTargetAccount().id;

        if (this.getBankState() !== BankStates.outOfService) {
            await this.addTransactionToNewTransactionsList(hashedPoSId, failedTransaction);

            // transfer cancelled Transaction to Issuer Bank to update the account transactions list
            const transferResult = await this.network.transferFailedTransactionToIssuer(failedTransaction);

            if (!transferResult.result) {   // error transferring cancelled transaction to Issuer Bank
                throw new Error(transferResult.message);
            }
        }

        // obtain bill for cancelled transaction
        const bill: BillType = this.network.transferFailedTransactionForIssuerBill(failedTransaction);

        return bill;
    }

    /**
     * Authorizes outlet by Id by checking its PoS was issued by this Bank.
     * 
     * @param outlet - Outlet which requested the authorization.
     *
     * @returns Boolean value indicating success or failure of Outlet authorization.
     */
    private authorize(outlet: Outlet): boolean {
        const outletPoS = outlet.getPoS();

        return outletPoS.getIssuerId() === this.getId();
    }

    /**
     * Forwards transaction to Issuer Bank to continue authorization flow.
     * 
     * @param transaction - Transaction to forward.
     * @param cancelSignal - Optional parameter used to check if Customer has cancelled payment while in progress.
     * 
     * @returns Promise with the received Bill from the Issuer Bank after it does authorization.
     */
    private async forwardTransactionToIssuerBank(transaction: Transaction, cancelSignal?: CancelSignalType): Promise<BillType> {
        console.log(consoleLogCyan, "[>] Getting Issuer Bank from Network ...");

        // do routing to Card's Issuer Bank
        const issuerBankOfCardOnTransaction: IssuerBank = (this.network.routing(transaction, BANK_ISSUER) as IssuerBank);

        console.log(consoleLogGreen, "\tIssuer Bank " + issuerBankOfCardOnTransaction.getName() + " routed succesfully.");
        console.log(consoleLogCyan, "[>] Issuer Bank " + issuerBankOfCardOnTransaction.getName() + " authorizing Transaction ...");

        // 3) Issuer Bank does authorization and returns Bill
        const issuerBankBill = await issuerBankOfCardOnTransaction!.authorizeTransaction(transaction, cancelSignal);

        if (transaction.getStatus() === TransactionStatuses.approved) {
            // increment price amount of approved transactions
            const transactionAmount = transaction.getAmount();
            if (transaction.getType() === TRANSACTION_INSTANT) {
                this.totalAmountApprovedInstantTransactions += transactionAmount;
                this.totalApprovedInstantTransactions += 1;
            } else {
                this.totalAmountApprovedNormalTransactions += transactionAmount;
                this.totalApprovedNormalTransactions += 1;
            }

            // increment total number of approved transactions
            this.noTotalApprovedTransactions += 1;

            // increment PoS Account funds if Transaction is approved
            await this.incrementAccountFundsForApprovedTransaction(transaction);
        }

        return issuerBankBill;
    }

    /**
     * Gets account data to write to a Bank's data file.
     * 
     * @returns Account data containing hashed Account info and Account funds as JSON string.
     */
    protected getNewAccountData(account: Account): AccountDataType {
        // get hash manager instance
        const hashManager = HashManager.getInstance();

        // hash account info
        const hashedAccountData = hashManager.hashObject(account.getAccountInfo());

        // create the Account to be added to file
        const accountDataObject: AccountDataType = {
            account: hashedAccountData,
            funds: POS_ACCOUNT_INITIAL_FUNDS,
            newTransactions: [],
            history: []
        }

        return accountDataObject;
    }

    /**
     * Receives funds from instant transaction.
     * To be called by the Mixed Type Bank parent when transferring funds from instant transaction.
     * 
     * @param fundsToReceive - Instant transaction amount. Must be >= 0.
     * @param mixedTypeBankParent - Mixed type bank parent of the current Acquirerer Bank.
     * 
     * @returns Promise with void value.
     */
    public async receiveFunds(fundsToReceive: number, mixedTypeBankParent: MixedTypeBank): Promise<void> {
        return this.modifyFundsByMixedParent(fundsToReceive, mixedTypeBankParent, ACQUIRERER_OP_TYPE_RECEIVE);
    }

    /**
     * Returns funds for cancelled transaction.
     * To be called by the Mixed Type Bank parent when performing rollback for cancelled instant transaction.
     * 
     * @param fundsToReceive - Cancelled instant transaction amount.
     * @param mixedTypeBankParent - Mixed type bank parent of the current Acquirerer Bank.
     * 
     * @returns Promise with void value.
     */
    public async returnFunds(fundsToSend: number, mixedTypeBankParent: MixedTypeBank): Promise<void> {
        return this.modifyFundsByMixedParent(fundsToSend, mixedTypeBankParent, ACQUIRERER_OP_TYPE_RETURN);
    }

    /**
     * Either returns or receives funds from Mixed Type Bank Parent.
     * Receive: To be called by the Mixed Type Bank parent when transferring funds from instant transaction.
     * Return: To be called by the Mixed Type Bank parent when performing rollback for cancelled instant transaction.
     * 
     * @param value - Amount by which to modify Bank's funds.
     * @param mixedTypeBankParent - Mixed type bank parent of the current Acquirerer Bank.
     * 
     * @returns Promise with void value.
     */
    private async modifyFundsByMixedParent(value: number, mixedTypeBankParent: MixedTypeBank, opType: AcquirererModifyFundsOpType): Promise<void> {
        // verify that the mixed type bank that requested the receiveFunds op is the mixed type bank parent of this Bank
        if (this.getMixedTypeBankParent().getId() === mixedTypeBankParent.getId()) {
            if (value < 0) {   // invalid value
                throw new Error(ERR_INVALID_VALUE);
            }

            // update Bank's info in the file
            const updatedFunds = opType === ACQUIRERER_OP_TYPE_RECEIVE ? this.getFunds() + value : this.getFunds() - value;
            const updateBankDataResult = await this.updateBankFunds(updatedFunds);

            if (!updateBankDataResult.result) { // update bank data failure
                throw new Error(updateBankDataResult.message);
            }
        }
    }

    /**
     * Method to get class relevant statistics.
     * 
     * @returns Acquirerer Bank statistics object.
     */
    protected getStatistics(): MonitorableStatistics {
        const bufferFundsInTransfond = this.getBufferFundsInTransfond() ?? 0;

        return {
            [BANK_INITIAL_FUNDS]: this.initialBankFunds,
            [BANK_CURRENT_FUNDS]: this.getFunds(),
            [INITIAL_BUFFER_FUNDS_IN_TRANSFOND]: BANK_TRANSFOND_INITIAL_BUFFER_FUNDS,
            [BUFFER_FUNDS_IN_TRANSFOND]: bufferFundsInTransfond,
            [FUNDS_SENT_TO_TRANSFOND]: this.fundsSentToTransfond,
            [FUNDS_RECEIVED_FROM_TRANSFOND]: this.fundsReceivedFromTransfond,
            [TOTAL_PRICE_AMOUNT_APPROVED_NORMAL_TRANSACTIONS]: this.totalAmountApprovedNormalTransactions,
            [TOTAL_PRICE_AMOUNT_APPROVED_INSTANT_TRANSACTIONS]: this.totalAmountApprovedInstantTransactions,
            [NUMBER_TOTAL_APPROVED_TRANSACTIONS]: this.noTotalApprovedTransactions + "/" + this.noTotalTransactions,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS]: this.noTotalDeniedTransactions + "/" + this.noTotalTransactions,
            [NUMBER_TOTAL_CANCELLED_TRANSACTIONS]: this.noTotalCancelledTransactions + "/" + this.noTotalTransactions,
            [NUMBER_TOTAL_APPROVED_NORMAL_TRANSACTIONS]: this.totalApprovedNormalTransactions + "/" + this.noTotalApprovedTransactions,
            [NUMBER_TOTAL_APPROVED_INSTANT_TRANSACTIONS]: this.totalApprovedInstantTransactions + "/" + this.noTotalApprovedTransactions,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_ISSUED_BY_BANK]: EMPTY_STATISTIC,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_AVAILABLE]: EMPTY_STATISTIC,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_CUSTOMER_INSUFFICIENT_FUNDS]: EMPTY_STATISTIC,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_MAX_TRANSFER_EXCEEDED]: EMPTY_STATISTIC,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_BANK_ERROR]: EMPTY_STATISTIC,
            [BANK_STATE]: this.bankState,
            [NUMBER_ACCOUNTS_CREATED]: this.noTotalAccountsCreated,
            [NUMBER_TRANSFOND_EOD]: this.noTimesTransfondEOD,
        };
    }
}