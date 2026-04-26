import { Account } from "../account";
import { ACCOUNT_ALREADY_IN_BANK_DATA_FILE, BANK_ISSUER, consoleLogGreen, consoleLogMagenta, consoleLogRed, EMPTY_STRING, ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE, ERR_BANK_OUT_OF_SERVICE, ERR_BANK_REGISTER_TO_TRANSFOND_FAILURE, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER, ERR_INVALID_VALUE, ERR_METHOD_NOT_IMPLEMENTED, ERR_MIXED_TYPE_BANK_PARENT_NOT_FOUND, ERR_UPDATE_FILE_MAX_RETRIES, MAX_FILE_UPDATE_RETRIES, MS_DELAY_FILE_UPDATE_RETRY, OPERATION_DECREMENT, OPERATION_INCREMENT, TRANSACTION_NORMAL, UPDATE_ACCOUNT_OP_TYPE_ADD_TRANSACTION, UPDATE_ACCOUNT_OP_TYPE_CLEAR_NEW_TRANSACTIONS, UPDATE_ACCOUNT_OP_TYPE_FUNDS, UPDATE_ACCOUNT_OP_TYPE_MOVE_TRANSACTIONS_TO_HISTORY, UPDATE_ACCOUNT_OP_TYPE_REMOVE_TRANSACTION, UPDATE_ACCOUNT_OP_TYPE_STATUS } from "../const";
import { BankJsonFileManager } from "../fileManager";
import { Transfond } from "../transfond";
import { AccountDataType, ApprovedTransaction, BankConstructorInfo, BankDbFileInfo, BasicBankType, OperationResult, NumericValueOperationType, UpdateAccountOpType } from "../types";
import path from "path";
import { Transaction } from "../transaction";
import { newOperationResult } from "../helpers/operationResult";
import { BankStates, CardStatuses, MonitorableClass, TransactionStatuses } from "../enums";
import { MixedTypeBank } from "./mixedTypeBank";
import { delay, isEnumMember } from "../helpers";
import { Network } from "../network";
import { createApprovedTransaction } from "../helpers/transaction";
import { Monitorable } from "../monitor/monitorableAbstractClass";
import { HashManager } from "../hashManager";
import chalk from "chalk";


/**
 * Abstract Bank class that is the base class of the extending Banks (ISSUER or ACQUIRERER).
 * A Bank creates Accounts and does authorization operations.
 * It keeps Bank and Accounts data in a register (local file).
 */
export abstract class Bank extends Monitorable {
    // monitorable attributes
    /**
     * Total number of Accounts created by the Bank.
     */
    protected noTotalAccountsCreated: number;
    /**
     * Total number of Transactions processed by the Bank.
     */
    protected noTotalTransactions: number;
    /**
     * Total number of Transactions approved by the Bank.
     */
    protected noTotalApprovedTransactions: number;
    /**
     * Total number of Transactions denied by the Bank.
     */
    protected noTotalDeniedTransactions: number;
    /**
     * Total number of Transactions cancelled by the Customer.
     */
    protected noTotalCancelledTransactions: number;
    /**
     * Total number of times Transfond ran the EOD flow.
     */
    protected noTimesTransfondEOD: number;
    /**
     * Total number of funds sent to Transfond buffer funds.
     */
    protected fundsSentToTransfond: number;
    /**
     * Total number of funds received from the Transfond buffer funds.
     */
    protected fundsReceivedFromTransfond: number;
    /**
     * Initial funds of the Bank.
     */
    protected initialBankFunds: number;
    /**
     * Total price amount of approved PENDING transactions.
     */
    protected totalAmountApprovedNormalTransactions: number;
    /**
     * Total price amount of approved INSTANT transactions.
     */
    protected totalAmountApprovedInstantTransactions: number;
    /**
    * Total number of approved PENDING transactions.
    */
    protected totalApprovedNormalTransactions: number;
    /**
     * Total number of approved INSTANT transactions.
     */
    protected totalApprovedInstantTransactions: number;

    /**
     * Instance that manages I/O operations to Bank register.
     */
    protected bankJsonFileManager: BankJsonFileManager;
    private name: string;
    private address: string;
    private funds: number;
    /**
     * Hash manager instance to manage hashing operations.
     */
    protected hashManager: HashManager;
    /**
     * Flag that is set to TRUE when the Bank register file is written to or read from by a method.
     * Used to prevent race conditions by multiple method calls to same file.
     */
    protected bankDataFileBusy = false;
    /**
     * Only applicable if the Bank is an Acquirerer or Issuer instance of a Mixed Type Bank. Otherwise - undefined.
     */
    private mixedTypeBankParent: MixedTypeBank | undefined;
    /**
     * Type of the Bank - ISSUER or ACQUIRERER.
     */
    protected bankType: BasicBankType;
    /**
     * A Bank can be operational (inService) or outOfService.
     * If a Bank is outOfService, it denies any incoming authorization request.
     */
    protected bankState: BankStates;
    /**
     * State of the Bank before EOD.
     * Used so it can be reset after EOD Transfond settlement is done.
     */
    protected bankStateBeforeEOD: BankStates;
    /**
     * Network instance used for routing.
     */
    protected network: Network;

    constructor(bankInfo: BankConstructorInfo, bankType: BasicBankType, id?: string, mixedTypeBankParent?: MixedTypeBank) {
        const monitorableClass = bankType === BANK_ISSUER ? MonitorableClass.bankIssuer : MonitorableClass.bankAcquirerer;
        // super(monitorableClass + '_' + bankInfo.name.replace(/\s/g, ''), id);
        super(id);

        this.monitorableClassName = monitorableClass + '_' + bankInfo.name.replace(/\s/g, '');

        // initialize Bank attributes
        this.name = bankInfo.name;
        this.address = bankInfo.address;
        this.funds = bankInfo.funds;
        this.bankType = bankType;

        // initialize monitorable attributes
        this.noTotalAccountsCreated = 0;
        this.noTotalTransactions = 0;
        this.noTotalApprovedTransactions = 0;
        this.noTotalDeniedTransactions = 0;
        this.noTimesTransfondEOD = 0;
        this.fundsSentToTransfond = 0;
        this.fundsReceivedFromTransfond = 0;
        this.noTotalCancelledTransactions = 0;
        this.initialBankFunds = bankInfo.funds;
        this.totalAmountApprovedNormalTransactions = 0;
        this.totalAmountApprovedInstantTransactions = 0;
        this.totalApprovedInstantTransactions = 0;
        this.totalApprovedNormalTransactions = 0;

        // Mixed Type Bank parent has the same Id as its Issuer and Acquirerer instances.
        if (mixedTypeBankParent && mixedTypeBankParent.getId() === this.getId()) {
            this.mixedTypeBankParent = mixedTypeBankParent;
        }

        // register Bank to Transfond
        const addToTransfondResult = this.addBankToTransfond();

        if (!addToTransfondResult.result) { // couldn't register to Transfond
            throw new Error(ERR_BANK_REGISTER_TO_TRANSFOND_FAILURE + " - " + addToTransfondResult.message);
        }

        // Bank is initially operational
        this.bankState = BankStates.inService;
        this.bankStateBeforeEOD = BankStates.inService;

        // initialize bank file manager with Bank's file path
        this.bankJsonFileManager = new BankJsonFileManager(this.getBankJsonFilePath(), this.getBankJsonFileDirectoryPath());

        // initialize network
        this.network = Network.getInstance();

        // initialize hash manager
        this.hashManager = HashManager.getInstance();
    }

    /**
     * Checks if Bank is operational.
     * 
     * @returns void. Throws error if Bank is out of service.
     */
    protected checkBankIsOperational(): void {
        if (this.getBankState() === BankStates.outOfService) {   // bank out of service
            throw new Error(this.getName() + ' ' + ERR_BANK_OUT_OF_SERVICE);
        }
    }

    /**
     * Registers the Bank to the Transfond.
     *
     * @returns Operation result with boolean value indicating success or failure and a corresponding message.
     */
    protected addBankToTransfond(): OperationResult {
        const transfond = Transfond.getInstance();

        return transfond.registerBank(this);
    }

    /**
     * Gets the value of the buffer funds a Bank has in the Transfond.
     */
    protected getBufferFundsInTransfond() {
        // get transfond instance
        const transfond = Transfond.getInstance();

        return transfond.getBankBufferFunds(this.getHashedId(), this.getBankType());
    }

    /**
     * @returns Boolean indicating if the Bank register file is busy or not.
     */
    protected checkDataFileBusy(): boolean {
        return this.bankDataFileBusy || this.bankState === BankStates.settlement;
    }

    /**
     * Helper function to retry I/O operation.
     * 
     * @param attempts - Current number of attempts for I/O operation.
     * @param fn - I/O operation callback to be retried.
     * 
     * @returns - Return value of I/O operation callback.
     */
    protected async retryOp<T>(attempts: number, fn: () => Promise<T>): Promise<T> {
        // check if max update attempts reached
        if (attempts === MAX_FILE_UPDATE_RETRIES) {  // max update attempts reached; failing.
            throw new Error(ERR_UPDATE_FILE_MAX_RETRIES);
        }

        // wait until retry
        await delay(MS_DELAY_FILE_UPDATE_RETRY);
        console.log(consoleLogMagenta, "\t\t(Bank register busy. Retrying. Attempt number: " + attempts + ")");

        // retry
        return fn();
    }

    /**
     * Changes an Account's (Card or PoS) funds by a given value, either incrementing or decrementing it.
     * 
     * @param value - Value to increment or decrement in Account's funds. Must be a positive number.
     * @param hashedAccountId - Hashed Id of account whose funds to modify.
     * @param numericValueOperationType - Type of operation: increment or decrement.
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     * 
     * @returns Promise with boolean value indicating success or failure and a corresponding message.
     */
    protected async changeAccountFunds(value: number, hashedAccountId: string, numericValueOperationType: NumericValueOperationType, attempts: number = 0): Promise<OperationResult> {
        if (value < 0) {
            return newOperationResult(false, ERR_INVALID_VALUE);
        }

        try {
            if (this.checkDataFileBusy()) { // Bank data file busy
                return this.retryOp(attempts + 1, () => this.changeAccountFunds(value, hashedAccountId, numericValueOperationType, attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            // get Accounts list in the Bank file
            const accountsList = await this.bankJsonFileManager.getBankAccounts();

            // reset busy data file flag for update accounts I/O operation which checks the flag as well
            this.setBankDataFileBusyFlag(false);

            // get Account from file
            const accountInFile = this.bankJsonFileManager.findAccount(hashedAccountId, accountsList);

            // update funds
            const currentAccountFunds = accountInFile.funds;
            let updatedFunds: number = currentAccountFunds;

            if (numericValueOperationType === OPERATION_INCREMENT) {
                updatedFunds = currentAccountFunds + value;
            } else if (numericValueOperationType === OPERATION_DECREMENT) {
                updatedFunds = currentAccountFunds - value;
            }

            return this.updateAccountFunds(hashedAccountId, updatedFunds);
        } catch (e) {
            // return newOperationResult(false, (e as Error).toString());
            this.setBankState(BankStates.outOfService);
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * Decrements an Account's (Card or PoS) funds by a given value.
     * 
     * @param decrementValue - Value to decrement from account. Must be a positive number.
     * @param hashedAccountId - Hashed Id of account whose funds to modify.
     * 
     * @returns Promise with boolean value indicating success or failure and a corresponding message.
     */
    protected async decrementAccountFunds(decrementValue: number, hashedAccountId: string): Promise<OperationResult> {
        return this.changeAccountFunds(decrementValue, hashedAccountId, OPERATION_DECREMENT);
    }

    /**
     * Increments an Account's (Card or PoS) funds by a given value.
     * 
     * @param decrementValue - Value to increment to account. Must be a positive number.
     * @param hashedAccountId - Hashed Id of account whose funds to modify.
     * 
     * @returns Promise with boolean value indicating success or failure and a corresponding message.
     */
    protected async incrementAccountFunds(incrementValue: number, hashedAccountId: string): Promise<OperationResult> {
        return this.changeAccountFunds(incrementValue, hashedAccountId, OPERATION_INCREMENT);
    }

    /**
     * Gets new account data to write to a Bank's data file.
     * Must be implemented by extending classes.
     * 
     * @returns Account data containing hashed Account info and Account funds as JSON string.
     */
    protected getNewAccountData(account: Account): AccountDataType {
        throw new Error(ERR_METHOD_NOT_IMPLEMENTED);
    }

    /**
     * Get file path bank identifier to use in Bank's local data file name.
     *
     * @returns String representing the bank identifier to use in Bank's local db data file name.
     */
    private getFilePathBankIdentifier(): string {
        return this.getBankType() + '_' + this.getName().replace(/\s/g, "");
    }

    /**
     * Get path of Bank's local data file directory.
     *
     * @returns String representing the path of Bank's local data file directory.
     */
    private getBankJsonFileDirectoryPath(): string {
        const basePath = path.resolve(__dirname, '..') + '/bankData';

        return basePath;
    }

    /**
     * Get file path of Bank's local data file.
     *
     * @returns String representing the file path of Bank's local data file.
     */
    private getBankJsonFilePath(): string {
        // file identifier
        const filePathBankIdentifier = this.getFilePathBankIdentifier();
        // directory path
        const dirPath = this.getBankJsonFileDirectoryPath();
        // absolute path to file
        return dirPath + `/BANK_${filePathBankIdentifier}.json`;
    }

    /**
     * Initializes Bank's local file with empty data.
     * 
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     * 
     * @returns Promise with boolean value representing success or failure of operation and a corresponding message.
     */
    public async initializeBankFile(attempts: number = 0): Promise<OperationResult> {
        try {
            if (this.checkDataFileBusy()) { //Bank data file busy
                return this.retryOp(attempts + 1, () => this.initializeBankFile(attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            return this.bankJsonFileManager.initializeJsonFile(this.getBankType());
        } catch (e) {
            this.setBankState(BankStates.outOfService);
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        } finally {
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * Adds an Account's data to the Bank's data file.
     * Is called when an Account is created by a bank.
     * 
     * @param account - Account's data to add to Bank's data file.
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     *
     * @returns Promise with boolean value indicating success or failure of add account operation.
     */
    protected async addAccountData(account: Account, attempts: number = 0): Promise<OperationResult> {
        try {
            if (this.checkDataFileBusy()) { //Bank data file busy
                return this.retryOp(attempts + 1, () => this.addAccountData(account, attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            // check if Account is already in the Bank's data file
            const bankAccounts = await this.bankJsonFileManager.getBankAccounts();

            try {   // if account is already in the file, it won't be added again
                this.bankJsonFileManager.findAccount(this.hashManager.hashEntry(account.getId()), bankAccounts);
            } catch (e) {   // account not found in the file; add it.
                if ((e as Error).message === ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE) {   // account not found; add it.
                    const accountData: AccountDataType = this.getNewAccountData(account);
                    const addAccountResult = this.bankJsonFileManager.addBankAccount(accountData);
                    if (!addAccountResult) {
                        return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
                    }

                    return addAccountResult;
                }
            } finally {
                // reset busy data file flag
                this.setBankDataFileBusyFlag(false);
            }

            return newOperationResult(false, ACCOUNT_ALREADY_IN_BANK_DATA_FILE);
        } catch (e) {
            // throw (e);
            this.setBankState(BankStates.outOfService);
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * Retrieves an Account's funds if the Account was created by this Bank.
     * 
     * @param account - Searched account.
     * @param attempts - Optional param used to avoid race conflicts on the file.
     * 
     * @returns The Account's funds value.
     */
    public async getAccountFunds(account: Account, attempts: number = 0): Promise<number> {
        try {
            if (this.checkDataFileBusy()) { // Bank data file busy
                return this.retryOp(attempts + 1, () => this.getAccountFunds(account, attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            // get Accounts list in the Bank file
            const accountsList = await this.bankJsonFileManager.getBankAccounts();

            // reset busy data file flag for update accounts I/O operation which checks the flag as well
            this.setBankDataFileBusyFlag(false);

            // get Account from file
            const hashedAccountId = this.hashManager.hashEntry(account.getId());
            const accountInFile = this.bankJsonFileManager.findAccount(hashedAccountId, accountsList);

            return accountInFile.funds;
        } catch (e) {
            // throw (e);
            this.setBankState(BankStates.outOfService);
            throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }
    /**
     * Updates an Account's funds in the Bank's data file.
     * 
     * @param hashedAccountId - Hashed Id of Account which to update.
     * @param newData - New funds value or New transactions value or new Card status.
     * @param updateAccountOpType - Indicates value to update.
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     *
     * @returns Promise with boolean value indicating success or failure of updating account operation and message.
     */
    protected async updateAccountData(hashedAccountId: string, newData: number | Transaction[] | CardStatuses | Transaction | string[], updateAccountOpType: UpdateAccountOpType, attempts = 0): Promise<OperationResult> {
        try {
            if (this.checkDataFileBusy()) { // Bank data file busy
                return this.retryOp(attempts + 1, () => this.updateAccountData(hashedAccountId, newData, updateAccountOpType, attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            // initialize result variable
            let result: OperationResult = newOperationResult(false, EMPTY_STRING);

            switch (updateAccountOpType) {
                // update an Account's funds
                case UPDATE_ACCOUNT_OP_TYPE_FUNDS:
                    if (typeof newData === 'number') {
                        result = await this.bankJsonFileManager.updateAccountFunds(hashedAccountId, newData, this.getBankType());
                    } else {
                        result = newOperationResult(false, ERR_INVALID_VALUE);
                    }
                    break;
                // clear an Account's new transactions list
                case UPDATE_ACCOUNT_OP_TYPE_CLEAR_NEW_TRANSACTIONS:
                    result = await this.bankJsonFileManager.overrideAccountNewTransactions(hashedAccountId, []);
                    break;
                // update a Card Account's status
                case UPDATE_ACCOUNT_OP_TYPE_STATUS:
                    if (isEnumMember(newData, CardStatuses)) {
                        result = await this.bankJsonFileManager.updateCardAccountStatus(hashedAccountId, newData);
                    } else {
                        result = newOperationResult(false, ERR_INVALID_VALUE);
                    }
                    break;
                // remove a transaction from approved transactions
                case UPDATE_ACCOUNT_OP_TYPE_REMOVE_TRANSACTION:
                    if (newData instanceof Transaction) {
                        result = await this.bankJsonFileManager.removeAccountTransaction(hashedAccountId, newData);
                    } else {
                        result = newOperationResult(false, ERR_INVALID_VALUE);
                    }
                    break;
                case UPDATE_ACCOUNT_OP_TYPE_ADD_TRANSACTION:
                    if (newData instanceof Transaction) {
                        result = await this.bankJsonFileManager.addAccountNewTransaction(hashedAccountId, newData, this.getBankType());
                    } else {
                        result = newOperationResult(false, ERR_INVALID_VALUE);
                    }
                    break;
                case UPDATE_ACCOUNT_OP_TYPE_MOVE_TRANSACTIONS_TO_HISTORY:
                    if (newData instanceof Array && newData.every(entry => typeof entry === 'string')) {
                        result = await this.bankJsonFileManager.moveTransactionsToHistory(hashedAccountId, newData);
                    } else {
                        result = newOperationResult(false, ERR_INVALID_VALUE);
                    }
                    break;
                default:
                    console.log(consoleLogRed, ERR_METHOD_NOT_IMPLEMENTED);
                    result = newOperationResult(false, ERR_METHOD_NOT_IMPLEMENTED);
            }

            console.log(consoleLogGreen, "\t\t[>] Updated " + this.getBankType() + " " + this.getName() + "'s Accounts register.");
            return result;
        } catch (e) {
            throw (e);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * Sets the busy data file flag to true or false.
     * 
     * @param value - Value to set busy data file flag to.
     */
    protected setBankDataFileBusyFlag(value: boolean) {
        this.bankDataFileBusy = value;
    }

    /**
     * Updates a Bank's funds in the Bank file.
     * 
     * @param newFunds - New funds to update Bank's file with. Must be >= 0.
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     *
     * @returns Promise with boolean value indicating success or failure of updating bank operation and message.
     */
    public async updateBankFunds(newFunds: number, attempts: number = 0): Promise<OperationResult> {
        try {
            if (this.bankDataFileBusy) { // Bank data file busy
                return this.retryOp(attempts + 1, () => this.updateBankFunds(newFunds, attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            if (newFunds < 0) {    // invalid value
                throw new Error(ERR_INVALID_VALUE);
            }

            this.funds = newFunds;

            const res = await this.bankJsonFileManager.overrideBankFunds(newFunds);

            return res;
        } catch (e) {
            this.setBankState(BankStates.outOfService);
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * Updates an Account's funds in the Bank register file.
     * 
     * @param hashedAccountId - Hashed Id of Account.
     * @param funds - New funds value.
     * 
     * @returns Promise with operation result with boolean value indicating success or failure and message.
     */
    public updateAccountFunds(hashedAccountId: string, funds: number): Promise<OperationResult> {
        return this.updateAccountData(hashedAccountId, funds, UPDATE_ACCOUNT_OP_TYPE_FUNDS);
    }

    /**
     * Adds a Transaction to an Account's new transactions list in the Bank register file.
     * 
     * @param hashedAccountId - Hashed Id of Account.
     * @param transactionToAdd - Transaction to add to list.
     * 
     * @returns Promise with operation result with boolean value indicating success or failure and message.
     */
    public async addTransactionToNewTransactionsList(hashedAccountId: string, transactionToAdd: Transaction): Promise<OperationResult> {
        try {
            console.log(chalk.cyan("[>] Bank " + this.getName() + " updating account data..."));

            return this.updateAccountData(hashedAccountId, transactionToAdd, UPDATE_ACCOUNT_OP_TYPE_ADD_TRANSACTION);
        } catch (e) {
            console.log(consoleLogRed, "Error adding new transaction to account list.");
            // bank out of service if it cant add transaction to list
            this.setBankState(BankStates.outOfService);
            throw (e);
        }
    }

    /**
     * Removes a transaction from an Account in the Bank file.
     * 
     * @param hashedAccountId - Hashed Id of Account.
     * @param transactionToRemove - Transaction to remove.
     * 
     * @returns Promise with operation result with boolean value indicating success or failure and message.
     */
    public async removeAccountTransaction(hashedAccountId: string, transactionToRemove: Transaction): Promise<OperationResult> {
        return this.updateAccountData(hashedAccountId, transactionToRemove, UPDATE_ACCOUNT_OP_TYPE_REMOVE_TRANSACTION);
    }

    /**
     * Sends approved transactions to Transfond.
     * To be called at EOD.
     *
     * @returns Promise with boolean result of send approved transactions to Transfond operation and instance with hashedBankId and Bank name.
     */
    public async sendApprovedTransactionsToTransfond(attempts: number = 0): Promise<OperationResult> {
        try {
            if (this.checkDataFileBusy() || this.getBankState() === BankStates.settlement) { // Bank data file busy
                return this.retryOp(attempts + 1, () => this.sendApprovedTransactionsToTransfond(attempts + 1));
            }
            // set bank state to settlement so other transactions are not added  to file while reading the pending ones at EOD
            this.bankStateBeforeEOD = this.getBankState();
            this.setBankState(BankStates.settlement);
            await delay(50);

            // 1. get pending approved transactions
            const approvedTransactions = await this.getPendingApprovedTransactions();

            // 2. call transfond to update Bank's pending approved transactions
            const transfond = Transfond.getInstance();
            const transfondUpdateResult = transfond.updateBankInfoApprovedTransactions(this.getHashedId(), approvedTransactions, this.getBankType());

            if (!transfondUpdateResult.result) {    // error updating pending approved transactions in Transfond
                console.log(consoleLogRed, "Bank " + this.getName() + " can't send approved transactions to Transfond. Going out of service.");
                // set Bank to be out of service
                this.setBankState(BankStates.outOfService);
            } else {    // updating pending approved transactions in Transfond OK; reset bank state
                await delay(50);
                this.setBankState(this.bankStateBeforeEOD);
            }

            // increment times Transfond ran EOD flow
            this.noTimesTransfondEOD += 1;

            return transfondUpdateResult;
        } catch (e) {
            // console.log(consoleLogRed, e);
            console.log(consoleLogRed, "Bank " + this.getName() + " can't send approved transactions to Transfond. Going out of service.");
            // set Bank to be out of service
            this.setBankState(BankStates.outOfService);

            return newOperationResult(false, (e as Error).message);
        }
    }

    /**
     * Receives extra buffer funds from Transfond.
     * 
     * @param initialAmount - Initial amount of funds of Bank in Trasnfond.
     * @param amount - Amount of funds to receive.
     *
     * @returns Operation result with boolean value and bank info.
     */
    public async receiveExtraBufferFundsFromTransfond(initialAmount: number, amount: number): Promise<OperationResult> {
        try {
            const bankFunds = this.getFunds();
            const newBankFunds = bankFunds + amount;

            const updateBankDataResult = await this.updateBankFunds(newBankFunds);

            if (!updateBankDataResult.result) { // error updating bank file
                if (this.getBankState() !== BankStates.outOfService) {
                    console.log(consoleLogRed, "Bank " + this.getName() + " can't update its data file. Going out of service.");
                    this.setBankState(BankStates.outOfService);
                }

                throw new Error(updateBankDataResult.message);
            }

            // get transfond instance
            const transfond = Transfond.getInstance();

            // update Transfond registrar
            const transfondUpdate = transfond.updateBankInfoBufferFunds(this.getHashedId(), initialAmount - amount, this.getBankType());

            if (!transfondUpdate.result) {  // error updating Transfond registrar
                throw new Error(transfondUpdate.message);
            }

            // update received funds from Transfond
            this.fundsReceivedFromTransfond += amount;

            // this.setBankState(this.bankStateBeforeEOD);

            return newOperationResult(true, EMPTY_STRING);
        } catch (e) {
            if (this.getBankState() !== BankStates.outOfService) {
                // set bank to out of service if it can't send buffer funds to transfond
                console.log(consoleLogRed, "Bank " + this.getName() + " couldn't receive extra funds from Transfond. Going out of service.");
                this.setBankState(BankStates.outOfService);
            }

            throw (e);
        }
    }

    /**
     * Gets pending approved transactions at EOD to send to Transfond.
     * 
     * @param attempts - Optional parameter used for retrying if the file is busy to avoid race conflicts.
     *
     * @returns Approved transactions list.
     */
    protected async getPendingApprovedTransactions(attempts: number = 0): Promise<ApprovedTransaction[]> {
        try {
            if (this.bankDataFileBusy) { // Bank data file busy
                return this.retryOp(attempts + 1, () => this.getPendingApprovedTransactions(attempts + 1));
            }
            // update busy data file flag
            this.setBankDataFileBusyFlag(true);

            // read Bank file
            const bankData: BankDbFileInfo = await this.bankJsonFileManager.readBankDataFileContent();

            // get Accounts in file
            const bankAccounts: AccountDataType[] = bankData.accounts;

            // approved transactions accumulator list
            let approvedTransactions: ApprovedTransaction[] = [];

            // iterate through Accounts
            for (const bankAccount of bankAccounts) {
                // get Account's new transactions
                const bankAccountTransactions = bankAccount.newTransactions;

                // iterate through transactions
                for (const transaction of bankAccountTransactions) {
                    // only add transaction to list if it is PENDING and APPROVED
                    if (transaction.type === TRANSACTION_NORMAL && transaction.status === TransactionStatuses.approved) {
                        const newApprovedTransaction: ApprovedTransaction = createApprovedTransaction(transaction);

                        // add transaction to list
                        approvedTransactions.push(newApprovedTransaction);
                    }
                }

                if (bankAccountTransactions.length > 0) {
                    const procesesedTransactionsIds = bankAccountTransactions.map(approvedTransaction => approvedTransaction.id);
                    // move Account's new transactions list after transactions have been processed to history
                    await this.bankJsonFileManager.moveTransactionsToHistory(bankAccount.account.id, procesesedTransactionsIds);
                }
            }

            return approvedTransactions;
        } catch (e) {
            throw (e);
        } finally {
            // reset busy data file flag
            this.setBankDataFileBusyFlag(false);
        }
    }

    /**
     * @returns The Mixed Type Bank parent of the Bank. Throws error if Mixed Type Bank parent is not set.
     */
    public getMixedTypeBankParent(): MixedTypeBank {
        if (!this.mixedTypeBankParent) {
            throw new Error(ERR_MIXED_TYPE_BANK_PARENT_NOT_FOUND);
        }
        return this.mixedTypeBankParent;
    }

    public getName(): string {
        return this.name;
    }

    public getAddress(): string {
        return this.address;
    }

    public getFunds(): number {
        return this.funds;
    }

    public getBankType(): BasicBankType {
        return this.bankType;
    }

    public getBankState() {
        return this.bankState;
    }

    protected setBankState(bankState: BankStates) {
        this.bankState = bankState;
    }

    protected getHashedId() {
        return this.hashManager.hashEntry(this.getId());
    }

}