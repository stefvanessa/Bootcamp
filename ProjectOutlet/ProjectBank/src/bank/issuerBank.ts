import { Bank } from ".";
import { Card, CardFactory } from "../card";
import { BANK_ISSUER, CARD_ALREADY_ISSUED, consoleLogCyan, consoleLogGreen, consoleLogMagenta, consoleLogRed, EMPTY_STRING, ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE, ERR_BANK_INSUFFICIENT_FUNDS_FOR_BUFFER_FUNDS, ERR_CARD_NOT_ISSUED_BY_BANK, ERR_CUSTOMER_CANCELLED_TRANSACTION, ERR_CUSTOMER_CARD_NOT_AVAILABLE, ERR_INSUFFICIENT_FUNDS, ERR_ISSUER_BANK_AUTHORIZATION_FAILURE, ERR_MAX_TRANSFER_EXCEEDED, CARD_TYPE_STANDARD, NUMBER_TOTAL_TRANSACTIONS, NUMBER_TOTAL_APPROVED_TRANSACTIONS, NUMBER_TOTAL_DENIED_TRANSACTIONS, BUFFER_FUNDS_IN_TRANSFOND, NUMBER_TRANSFOND_EOD, FUNDS_SENT_TO_TRANSFOND, FUNDS_RECEIVED_FROM_TRANSFOND, NUMBER_TOTAL_CANCELLED_TRANSACTIONS, TRANSACTION_INSTANT, BANK_INITIAL_FUNDS, BANK_CURRENT_FUNDS, INITIAL_BUFFER_FUNDS_IN_TRANSFOND, TOTAL_PRICE_AMOUNT_APPROVED_INSTANT_TRANSACTIONS, NUMBER_TOTAL_APPROVED_INSTANT_TRANSACTIONS, BANK_STATE, NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_AVAILABLE, NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_ISSUED_BY_BANK, NUMBER_TOTAL_DENIED_TRANSACTIONS_CUSTOMER_INSUFFICIENT_FUNDS, NUMBER_TOTAL_DENIED_TRANSACTIONS_MAX_TRANSFER_EXCEEDED, NUMBER_TOTAL_DENIED_TRANSACTIONS_BANK_ERROR, TOTAL_PRICE_AMOUNT_APPROVED_NORMAL_TRANSACTIONS, NUMBER_TOTAL_APPROVED_NORMAL_TRANSACTIONS, NUMBER_ACCOUNTS_CREATED, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER } from "../const";
import { BankCustomer } from "../customer";
import { BankStates, CardStatuses, TransactionStatuses } from "../enums";
import { Transaction } from "../transaction";
import { AccountDataType, BankConstructorInfo, BillType, CancelSignalType, CardAccountInfo, CardInfo, MonitorableStatistics, OperationResult } from "../types";
import { Account } from "../account";
import { newOperationResult } from "../helpers/operationResult";
import { Transfond } from "../transfond";
import { MixedTypeBank } from "./mixedTypeBank";
import { BANK_TRANSFOND_INITIAL_BUFFER_FUNDS, CARD_ACCOUNT_INITIAL_FUNDS_MAX, CARD_ACCOUNT_INITIAL_FUNDS_MIN, MAX_TRANSFER_CARD_TYPE_PREMIUM, MAX_TRANSFER_CARD_TYPE_STANDARD } from "../scripts/initialize/config";
import { getRandomNumber } from "../helpers";
import chalk from "chalk";


/**
 * IssuerBank class that manages Accounts for Customers and authorizes Transactions.
 */
export class IssuerBank extends Bank {
    // monitorable issuer bank attributes
    /**
     * Total number of Transactions denied by the Bank by reason of denying.
     */
    private noTotalDeniedTransactionsCardNotIssuedByBank: number;
    private noTotalDeniedTransactionsCardNotAvailable: number;
    private noTotalDeniedTransactionsInsufficientCustomerFunds: number;
    private noTotalDeniedTransactionsMaxTransferExceeded: number;
    private noTotalDeniedTransactionsBankError: number;

    constructor(bankInfo: BankConstructorInfo, id?: string, mixedTypeBankParent?: MixedTypeBank) {
        super(bankInfo, BANK_ISSUER, id, mixedTypeBankParent);

        // initialize monitorable attributes
        this.noTotalDeniedTransactionsCardNotIssuedByBank = 0;
        this.noTotalDeniedTransactionsCardNotAvailable = 0;
        this.noTotalDeniedTransactionsInsufficientCustomerFunds = 0;
        this.noTotalDeniedTransactionsMaxTransferExceeded = 0;
        this.noTotalDeniedTransactionsBankError = 0;
    }

    /**
     * Creates a new Customer Account and issues the Customer a Card.
     * 
     * @param cardAccountInfo - Card Account info.
     * @param activate - Optional boolean indicating if Card should be activated.
     *
     * @returns Promise with void value.
     */
    public async createCardAccount(cardAccountInfo: CardAccountInfo, activate: boolean = true): Promise<void> {
        try {   // check if Customer already has an issued Card
            const customerCard = cardAccountInfo.customer.getCard();

            console.log(CARD_ALREADY_ISSUED);
        } catch (e) {   // card not issued
            try {
                // set holder name to Customer name
                cardAccountInfo.cardInfo.holder = cardAccountInfo.customer.getName();

                // get Card Factory instance to create Card
                const cardFactory = CardFactory.getInstance();

                // create new Customer Card
                const newCustomerCard = cardFactory.createCard(cardAccountInfo.cardType, cardAccountInfo.cardInfo);

                // issue the new Card to the Customer
                await this.issueCard(cardAccountInfo.customer, newCustomerCard);

                // update bankId data in Bank's data file
                const addAccountResult = await this.addAccountData(newCustomerCard);

                if (!addAccountResult.result) { // error adding Account to file
                    this.setBankState(BankStates.outOfService);
                    throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
                }

                if (activate) {
                    // activate Card
                    await this.activateCard(cardAccountInfo.customer.getCard());
                }

                // increment created accounts counter
                this.noTotalAccountsCreated += 1;
            }
            catch (e) {
                this.setBankState(BankStates.outOfService);
                console.log(consoleLogRed, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
            }
        }
    }

    /**
     * Issues a card to a customer.
     * 
     * @param customer - Customer to issue card to.
     * @param card - Card to be issued to customer.
     *
     * @returns Promise with void value.
     */
    private async issueCard(customer: BankCustomer, card: Card): Promise<void> {
        card.setIssuerId(this.getId());
        customer.setCard(card);
    }

    /**
     * Activates a Card by setting the Card status to active and updating the Account in the Bank register file.
     * 
     * @param customer - Customer to issue card to.
     * @param card - Card to be issued to customer.
     *
     * @returns Promise with void value.
     */
    private async activateCard(card: Card): Promise<void> {
        card.activate();

        // update bank file busy flag
        this.setBankDataFileBusyFlag(true);

        // change status of Card Account in Bank file
        await this.bankJsonFileManager.updateCardAccountStatus(this.hashManager.hashEntry(card.getId()), CardStatuses.active).catch((e) => {
            console.log(consoleLogRed, "Bank couldn't write to Bank register. Going out of service ...");
            this.setBankState(BankStates.outOfService);
            throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        });

        // reset bank file busy flag
        this.setBankDataFileBusyFlag(false);
    }

    /**
     * Dectivates a Card by setting the Card status to inactive and updating the Account in the bank info file.
     * 
     * @param customer - Customer to issue card to.
     * @param card - Card to be issued to customer.
     *
     * @returns Promise with void value.
     */
    private async deactivateCard(card: Card): Promise<void> {
        card.deactivate();

        // update bank file busy flag
        this.setBankDataFileBusyFlag(true);

        // change status of card account in Bank file
        await this.bankJsonFileManager.updateCardAccountStatus(this.hashManager.hashEntry(card.getId()), CardStatuses.active);

        // reset bank file busy flag
        this.setBankDataFileBusyFlag(false);
    }

    /**
     * Authorizes a Transaction.
     * 
     * Checks if:
     * 1) Card on Transaction was issued by this Bank.
     * 2) Card is available (active and not expired).
     * 3) Card has enough funds to pay for Transaction.
     * 4) Transaction amount is not bigger than Card's network type max transfer.
     * 
     * @param transaction - Transaction to authorize.
     * @param cancelSignal - Optional parameter used to check if Customer has cancelled payment while in progress.
     *
     * @returns Promise with Bill resulted from transaction.
     */
    public async authorizeTransaction(transaction: Transaction, cancelSignal?: CancelSignalType): Promise<BillType> {
        try {
            // check if Bank is out of service
            this.checkBankIsOperational();

            console.log(consoleLogCyan, "\t\tIssuer Bank authorization started.");
            console.log("\t\t\tVerifying Card's identity...");

            // 1) verify Card's on Transaction identity
            this.verifyCardIdentity(transaction);

            console.log(consoleLogGreen, "\t\t\tCard's identity OK.");
            console.log("\t\t\tVerifying Card's availability...");

            // 2) verify card availablity
            await this.checkIfCardAvailable(transaction);

            console.log(consoleLogGreen, "\t\t\tCard's availability OK.");

            console.log("\t\t\tVerifying Card's balance...");

            // 3) check sufficient funds
            await this.checkBalanceOnCard(transaction);

            console.log(consoleLogGreen, "\t\t\tCard's balance OK.");
            console.log("\t\t\tVerifying Card's max transfer...");

            // 4) check max transfer
            this.checkMaxTransfer(transaction);

            console.log(consoleLogGreen, "\t\t\tCard's max transfer OK.");

            // 5) Issuer Bank blocks holder funds
            console.log(consoleLogCyan, "[>] Issuer bank " + this.getName() + " blocking holder funds ...");
            await this.blockHolderFunds(transaction);
            console.log(consoleLogGreen, "\tIssuer bank " + this.getName() + " has successfully blocked holder funds.");
            console.log("\n");

            // approve Transaction
            transaction.setStatus(TransactionStatuses.approved);

            // if Issuer Bank of Card on Transaction is the same as the Acquirerer Bank of Outlet PoS, Transaction is instant
            if (this.checkSameIssuerId(transaction)) {
                console.log(consoleLogCyan, "\t\tAcquirerer Bank is the same as Issuer Bank. Transaction is set to INSTANT.");

                // update Transaction type
                transaction.setType(TRANSACTION_INSTANT);

                // get mixed type bank parent to process instant transaction
                const mixedTypeBankParent = this.getMixedTypeBankParent();

                await mixedTypeBankParent.processInstantTransaction(transaction);
            } else {
                // update new transactions list if transaction not instant, 
                // because if instant it was already added to list by the Mixed Type bank parent
                await this.addTransactionToAccounts(transaction);
            }

            // console.log(consoleLogGreen, "\tIssuer Bank " + this.getName() + " authorized Transaction succesfully.");
            console.log(chalk.green("\tIssuer Bank " + this.getName() + " authorized ") + chalk.bold.yellow.bgBlack(transaction.getType().toUpperCase()) + chalk.green(" Transaction succesfully."));
            console.log(chalk.underline.white.bgBlack("\t\tTransaction status: " + transaction.getStatus() + "\n"));

            if (cancelSignal && cancelSignal.aborted) { // if Customer cancelled, rollback is required
                // update total number of cancelled transactions
                this.noTotalCancelledTransactions += 1;

                throw new Error(ERR_CUSTOMER_CANCELLED_TRANSACTION);
            }
        }
        catch (e) {
            // handle authorize transaction failure (auth denied or customer cancelled)
            await this.handleAuthorizeTransactionFailure((e as Error), transaction);
        } finally {
            // 7) Issuer Bank emits Bill
            const bill = this.emitBill(transaction);
            console.log(consoleLogCyan, "\n[>] Bill emitted to Customer.");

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

                this.noTotalApprovedTransactions += 1;
            }

            // increment total number of transactions
            this.noTotalTransactions += 1;

            return bill;
        }
    }

    /**
     * Checks that the Card on a Transaction is issued by this Bank.
     * 
     * @param transaction - Transaction to check.
     * 
     * @returns Void. Throws error if Card was not issued by this Bank.
     */
    private verifyCardIdentity(transaction: Transaction): void {
        const hashedCardIssuerId = transaction.getPayeeAccount().issuerId;

        if (hashedCardIssuerId !== this.getHashedId()) {  // Card was not issued by this Bank
            throw new Error(ERR_ISSUER_BANK_AUTHORIZATION_FAILURE + ' - ' + ERR_CARD_NOT_ISSUED_BY_BANK);
        }
    }

    /**
     * Does rollback for the cancelled transaction, sets its status to denied or cancelled depending on the error and adds it to Banks list.
     * 
     * @param failedTransaction - The failed transaction (cancelled or denied).
     * 
     * @returns Promise with void value.
     */
    private async handleAuthorizeTransactionFailure(e: Error, failedTransaction: Transaction): Promise<void> {
        try {
            if ((e as Error).message === ERR_CUSTOMER_CANCELLED_TRANSACTION) {  // Customer cancelled Transaction; do rollback
                // set Transaction to cancelled
                failedTransaction.setStatus(TransactionStatuses.cancelled);
                if (this.getBankState() !== BankStates.outOfService) {
                    await this.doRollbackForCancelledTransaction(failedTransaction);
                }
            } else {    // Transaction denied
                // do rollback for denied transaction.
                // set Transaction status to denied
                failedTransaction.setStatus(TransactionStatuses.denied);
                console.log(chalk.underline.white.bgBlack('\t\tTransaction status: denied'));

                // increment total number of denied transactions
                this.noTotalDeniedTransactions += 1;

                // increase monitorable number of denied transactions by reason
                this.increaseMonitorableDeniedTransactionReason(e);

                if (this.getBankState() !== BankStates.outOfService) {
                    // add Transaction to Customer Account in Issuer Bank and Outlet Account in Acquirerer Bank
                    await this.updateBanksTransactionListWithFailedTransaction(failedTransaction);
                }
            }

            console.log(consoleLogRed, (e as Error).message);
        } catch (e) {
            console.log(consoleLogRed, "Error handling failed authorization transaction. Going out of service.");
            // set bank out of service
            this.setBankState(BankStates.outOfService);
        }
    }

    /**
     * Increases the monitorable number of denied transactions by reason of error.
     * 
     * @param e - Error that caused the Transaction to be denied.
     */
    private increaseMonitorableDeniedTransactionReason(e: Error) {
        if ((e as Error).message.includes(ERR_CARD_NOT_ISSUED_BY_BANK)) {   // Card not issued by this Bank
            this.noTotalDeniedTransactionsCardNotIssuedByBank += 1;
        } else if ((e as Error).message.includes(ERR_CUSTOMER_CARD_NOT_AVAILABLE)) {    // Card not Available
            this.noTotalDeniedTransactionsCardNotAvailable += 1;
        } else if ((e as Error).message.includes(ERR_INSUFFICIENT_FUNDS)) { // Insufficient Customer funds
            this.noTotalDeniedTransactionsInsufficientCustomerFunds += 1;
        } else if ((e as Error).message.includes(ERR_MAX_TRANSFER_EXCEEDED)) {  // Max transfer allowed by Card type exceeded
            this.noTotalDeniedTransactionsMaxTransferExceeded += 1;
        } else {    // Bank error
            this.noTotalDeniedTransactionsBankError += 1;
        }
    }

    /**
     * Does rollback operation for a cancelled transaction:
     * 
     * If transaction is NOT INSTANT - unblock holder funds and remove transaction from approved transactions list.
     * If transaction is INSTANT - unblock holder funds, Acquirerer bank refunds transaction amount and remove transaction from approved transactions list.
     * 
     * @param transaction - Cancelled transaction.
     * 
     * @returns void. Throws error if encountering error.
     */
    private async doRollbackForCancelledTransaction(transaction: Transaction): Promise<void> {
        console.log(consoleLogMagenta, "\t[>] Doing rollback for cancelled transaction...");
        console.log(chalk.underline.white.bgBlack("\t\t[>] Unblocking holder funds..."));

        // 1) unblock holder funds
        await this.unblockHolderFunds(transaction);
        console.log(consoleLogGreen, "\t\t[>] Holder funds unblocked.");

        if (transaction.getType() === TRANSACTION_INSTANT) {
            // if transaction is instant:
            // 1) Acquirerer Bank has to refund transaction amount and 
            // 2) Acquirerer & Issuer Banks remove transaction from approved transactions list

            // remove transaction from approved list & decrement funds from acquirerer
            const mixedTypeBankParent = this.getMixedTypeBankParent();

            console.log(chalk.underline.white.bgBlack("\t[>] Doing rollback for INSTANT cancelled transaction..."));
            await mixedTypeBankParent.doRollbackForCancelledTransaction(transaction);
            console.log(consoleLogGreen, "\t[>] Rollback for INSTANT cancelled transaction OK.");
        } else {
            // if transaction is pending: 
            // Acquirerer & Issuer Banks update transaction with new 'cancelled' status in transactions list
            console.log(chalk.underline.white.bgBlack("\t[>] Adding failed transaction to accounts..."));
            await this.updateBanksTransactionListWithFailedTransaction(transaction);
            console.log(consoleLogGreen, "\t[>] Added failed transaction to accounts.");
        }
    }

    /**
     * Deletes the old approved transaction from the Banks list and adds the failed one to them.
     * 
     * @param failedTransaction - The cancelled transaction.
     * 
     * @returns Promise with void value.
     */
    private async updateBanksTransactionListWithFailedTransaction(failedTransaction: Transaction): Promise<void> {
        if (failedTransaction.getType() === TRANSACTION_INSTANT) {
            // get mixed type bank parent to process instant transaction
            const mixedTypeBankParent = this.getMixedTypeBankParent();
            await mixedTypeBankParent.doRollbackForFailedTransaction(failedTransaction);
        } else {
            // remove transaction from approved transactions on Issuer and then re-add it with the status updated to 'cancelled'
            const hashedCardId = failedTransaction.getPayeeAccount().id;

            // remove old Transaction from Account's list
            let updateAccountResult = await this.removeAccountTransaction(hashedCardId, failedTransaction);
            if (!updateAccountResult.result) {   // update failed
                if (updateAccountResult.message !== ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE) {   // old transaction was not yet added
                    throw new Error(updateAccountResult.message);
                }
            }

            // add updated Transaction to Account's list
            updateAccountResult = await this.addTransactionToNewTransactionsList(hashedCardId, failedTransaction);
            if (!updateAccountResult.result) {   // update failed
                throw new Error(updateAccountResult.message);
            }

            // transfer cancelled transaction to acquirerer for it to update it in the account transactions list
            const transferCancelledTransactionResult = await this.network.transferFailedTransactionToAcquirerer(failedTransaction);

            if (!transferCancelledTransactionResult.result) { // Transaction transfer failure
                throw new Error(transferCancelledTransactionResult.message);
            }
        }
    }

    /**
     * Adds a Transaction to the new transactions list of the Payee Account on the Transaction.
     * Transfers it to Acquirerer Bank through the network to update its list as well.
     * 
     * @param transaction - Transaction to add to lists.
     * 
     * @returns Promise with void value. Throws error if encountering errors.
     */
    private async addTransactionToAccounts(transaction: Transaction): Promise<void> {
        // update Account's approved transactions
        const hashedCardId = transaction.getPayeeAccount().id;

        await Promise.allSettled([this.addTransactionToNewTransactionsList(hashedCardId, transaction), this.network.transferNewTransactionToAcquirerer(transaction)]);
    }

    /**
     * Checks if Transaction amount is above maximum MAX_TRANSFER allowed by the type of the Card on Transaction.
     * 
     * @param transaction - Transaction to verify.
     *
     * @returns Void. Throws error if max transfer is exceeded.
     */
    private checkMaxTransfer(transaction: Transaction): void {
        // get Transaction amount
        const transactionAmount = transaction.getAmount();

        // get max transfer allowed
        const maxTransferAllowed = transaction.getPayeeAccount().cardType === CARD_TYPE_STANDARD ? MAX_TRANSFER_CARD_TYPE_STANDARD : MAX_TRANSFER_CARD_TYPE_PREMIUM;

        if (transactionAmount > maxTransferAllowed) {   // max transfer exceeded
            throw new Error(ERR_ISSUER_BANK_AUTHORIZATION_FAILURE + ' - ' + ERR_MAX_TRANSFER_EXCEEDED + ' - ' + 'Max transfer allowed: ' + maxTransferAllowed + '; Transaction amount: ' + transactionAmount + '.');
        }
    }

    /**
     * Checks if the hashed target account id (hashed outlet pos id) is the same as the hashed id of the current bank.
     * 
     * @param transaction - Transaction to check.
     *
     * @returns Boolean indicating if the issuer id is the same as the bank id.
     */
    private checkSameIssuerId(transaction: Transaction): boolean {
        const hashedPoSIssuerId = transaction.getTargetAccount().issuerId;
        const hashedCardIssuerId = transaction.getPayeeAccount().issuerId;

        return hashedPoSIssuerId === hashedCardIssuerId;
    }

    /**
     * Emits the bill resulted after a payment process.
     * 
     * @param transaction - Transaction for which to emit bill.
     * @param success - Success or failure of payment operation.
     *
     * @returns Bill containing transaction info.
     */
    public emitBill(transaction: Transaction): BillType {
        const bill: BillType = {
            transaction: transaction.toJSON()
        }

        return bill;
    }

    /**
     * Sends funds to Transfond to update Bank's buffer funds.
     * 
     * @param initialAmount - Initial amount of funds of Bank in Transfond.
     * @param amount - Amount of funds to send for buffer funds.
     *
     * @returns Operation result with boolean value and bank info.
     */
    public async sendBufferFundsToTransfond(initialAmount: number, amount: number): Promise<OperationResult> {
        try {
            if (!this.checkSufficientFunds(amount)) {   // Bank doesn't have sufficient funds to send buffer funds
                if (this.getBankState() !== BankStates.outOfService) {
                    console.log(consoleLogRed, "\t\tBank " + this.getName() + " doesn't have sufficient funds to send buffer funds to Transfond. Going out of service.");

                    // set Bank to out of service
                    this.setBankState(BankStates.outOfService);
                }

                return newOperationResult(false, ERR_BANK_INSUFFICIENT_FUNDS_FOR_BUFFER_FUNDS);
            }

            // compute new bank funds after sending to Transfond
            const bankFunds = this.getFunds();
            const newBankFunds = bankFunds - amount;

            // update Bank funds
            const updateBankDataResult = await this.updateBankFunds(newBankFunds);

            if (!updateBankDataResult.result) { // error updating Bank file
                if (this.getBankState() !== BankStates.outOfService) {
                    console.log(consoleLogRed, updateBankDataResult);
                    console.log(consoleLogRed, "Bank " + this.getName() + " can't update its data file. Going out of service.");
                    // set Bank to out of service
                    this.setBankState(BankStates.outOfService);
                }

                throw new Error(updateBankDataResult.message);
            }

            // get Transfond instance
            const transfond = Transfond.getInstance();

            // update Transfond registrar
            const transfondUpdate = transfond.updateBankInfoBufferFunds(this.getHashedId(), initialAmount + amount, BANK_ISSUER);

            if (!transfondUpdate.result) {  // error updating Transfond registrar
                throw new Error(transfondUpdate.message);
            }

            // increase sent buffer funds to Transfond
            this.fundsSentToTransfond += amount;

            return newOperationResult(true, EMPTY_STRING);
        } catch (e) {
            if (this.getBankState() !== BankStates.outOfService) {
                // set bank to out of service if it can't send buffer funds to transfond
                console.log(consoleLogRed, "\t\tBank " + this.getName() + " doesn't have sufficient funds to send buffer funds to Transfond. Going out of service.");
                // set Bank to out of service
                this.setBankState(BankStates.outOfService);
            }

            throw (e);
        }
    }

    /**
     * Checks if Bank has sufficient funds for a required amount.
     * 
     * @param amount - Min amount to check.
     * 
     * @returns Boolean value indicating sufficient funds or not.
     */
    private checkSufficientFunds(amount: number): boolean {
        return amount < this.getFunds();
    }

    /**
     * Decrements funds on Customer's account.
     * 
     * @param transaction - Transaction for which to block funds.
     *
     * @returns Promise with void value. Throws error if holder funds could not be blocked.
     */
    private async blockHolderFunds(transaction: Transaction): Promise<void> {
        // get hashed card id to find corresponding Customer Account
        const hashedCardId = transaction.getPayeeAccount().id;
        // get Transaction amount
        const transactionAmount = transaction.getAmount();

        // update Account in Bank register file
        const decrementAccountFundsResult = await this.decrementAccountFunds(transactionAmount, hashedCardId);

        if (!decrementAccountFundsResult.result) {   // error blocking holder funds
            throw new Error(ERR_ISSUER_BANK_AUTHORIZATION_FAILURE + ' - ' + decrementAccountFundsResult.message);
        }
    }

    /**
     * Increments funds on Customer's account.
     * 
     * @param transaction - Transaction for which to unblock funds.
     *
     * @returns Promise with void value. Throws error if funds could not be unblocked.
     */
    private async unblockHolderFunds(transaction: Transaction): Promise<void> {
        // get hashed card id to find corresponding Customer Account
        const hashedCardId = transaction.getPayeeAccount().id;
        // get Transaction amount
        const transactionAmount = transaction.getAmount();

        // update Account in Bank register file
        const incrementAccountFundsResult = await this.incrementAccountFunds(transactionAmount, hashedCardId);

        if (!incrementAccountFundsResult.result) {   // error unblocking funds
            throw new Error(incrementAccountFundsResult.message);
        }
    }

    /**
     * Creates New Account data in the format to write to a Bank's data file.
     * 
     * @param account - Account whose object data to create.
     * 
     * @returns Account data containing hashed Account info, Account funds and Account's approved transactions.
     */
    protected getNewAccountData(account: Account): AccountDataType {
        // hash Card Id and Bank's Id
        const hashedAccountId = this.hashManager.hashEntry(account.getAccountInfo().id);
        const hashedAccountIssuerId = this.hashManager.hashEntry(account.getAccountInfo().issuerId);
        // get rest of Account data unhashed
        const accountData = account.getAccountInfo();

        // set hashed Ids
        accountData.id = hashedAccountId;
        accountData.issuerId = hashedAccountIssuerId;

        // generate Account data object
        const accountDataObject: AccountDataType = {
            account: accountData,
            funds: getRandomNumber(CARD_ACCOUNT_INITIAL_FUNDS_MIN, CARD_ACCOUNT_INITIAL_FUNDS_MAX),
            newTransactions: [],
            history: []
        }

        return accountDataObject;
    }

    /**
     * Checks if the balance on a Customer's Card is sufficient to pay for a value.
     * 
     * @param transaction - Transaction a Customer wants to pay.
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     *
     * @returns Promise with void value. Throws error if balance on card is insufficient to pay.
     */
    private async checkBalanceOnCard(transaction: Transaction, attempts: number = 0): Promise<void> {
        try {
            if (this.checkDataFileBusy()) { //Bank data file busy
                return this.retryOp(attempts + 1, () => this.checkBalanceOnCard(transaction, attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            // get Customer Account from bank accounts file
            const accounts = await this.bankJsonFileManager.getBankAccounts().catch((e) => {
                console.log(consoleLogRed, "Bank couldn't write to Bank register. Going out of service ...");
                this.setBankState(BankStates.outOfService);
                throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
            });
            const customerAccount = this.bankJsonFileManager.findAccount(transaction.getPayeeAccount().id, accounts);

            // get Transaction amount
            const fundsToPay = transaction.getAmount();
            // get balance on Card
            const balanceOnCard = customerAccount.funds;
            // verify if Card has sufficient balance to pay
            const isBalanceSufficient = (balanceOnCard >= fundsToPay);

            if (!isBalanceSufficient) { // insufficient funds
                console.log(consoleLogRed, "\t\t" + ERR_INSUFFICIENT_FUNDS + " - Customer funds: " + customerAccount.funds + "; Transaction amount: " + fundsToPay + ".");
                // console.log(consoleLogRed, "\t\t" + ERR_INSUFFICIENT_FUNDS);
                throw new Error(ERR_ISSUER_BANK_AUTHORIZATION_FAILURE + ' - ' + ERR_INSUFFICIENT_FUNDS);
            }
        } catch (e) {
            throw new Error((e as Error).message);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * Checks if a Customer's Card status is active and not expired.
     *
     * @param transaction - Transaction to check.
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     * 
     * @returns Promise with void value. Throws error if card is not available.
     */
    private async checkIfCardAvailable(transaction: Transaction, attempts: number = 0): Promise<void> {
        try {
            if (this.checkDataFileBusy()) { //Bank data file busy
                return this.retryOp(attempts + 1, () => this.checkIfCardAvailable(transaction, attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);
            // get Accounts from Bank register
            const bankData = await this.bankJsonFileManager.readBankDataFileContent().catch((e) => {
                console.log(consoleLogRed, "Bank couldn't write to Bank register. Going out of service ...");
                this.setBankState(BankStates.outOfService);
                throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
            });
            const cardAccounts = bankData.accounts;
            // find Card Account
            const cardAccountInDataFile = this.bankJsonFileManager.findAccount(transaction.getPayeeAccount().id, cardAccounts);
            if (!cardAccountInDataFile) {   // Card Account not found in Bank's accounts file
                throw new Error(ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE);
            }

            // check status
            const cardActive = (cardAccountInDataFile.account as CardInfo).status;
            // check if expire date has passed
            const cardExpired = (Date.parse(transaction.getPayeeAccount().expireDate) <= new Date().getTime());

            if ((cardActive !== CardStatuses.active) || cardExpired) { // card not available
                throw new Error(ERR_ISSUER_BANK_AUTHORIZATION_FAILURE + ' - ' + ERR_CUSTOMER_CARD_NOT_AVAILABLE + '.');
            }
        } catch (e) {
            throw (e);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * Method to get class relevant statistics.
     * 
     * @returns Issuer Bank statistics object.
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
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_ISSUED_BY_BANK]: this.noTotalDeniedTransactionsCardNotIssuedByBank + "/" + this.noTotalDeniedTransactions,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_CARD_NOT_AVAILABLE]: this.noTotalDeniedTransactionsCardNotAvailable + "/" + this.noTotalDeniedTransactions,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_CUSTOMER_INSUFFICIENT_FUNDS]: this.noTotalDeniedTransactionsInsufficientCustomerFunds + "/" + this.noTotalDeniedTransactions,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_MAX_TRANSFER_EXCEEDED]: this.noTotalDeniedTransactionsMaxTransferExceeded + "/" + this.noTotalDeniedTransactions,
            [NUMBER_TOTAL_DENIED_TRANSACTIONS_BANK_ERROR]: this.noTotalDeniedTransactionsBankError + "/" + this.noTotalDeniedTransactions,
            [BANK_STATE]: this.bankState,
            [NUMBER_ACCOUNTS_CREATED]: this.noTotalAccountsCreated,
            [NUMBER_TRANSFOND_EOD]: this.noTimesTransfondEOD,
        };
    }

    protected getHashedId() {
        return this.hashManager.hashEntry(this.getId());
    }
}