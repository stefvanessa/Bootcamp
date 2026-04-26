import { BANK_ISSUER, consoleLogRed, EMPTY_STRING, ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER, ERR_INVALID_FILE_EXTENSION, ERR_INVALID_FILE_PATH, ERR_INVALID_KEY } from "../const";
import { CardStatuses } from "../enums";
import { newOperationResult } from "../helpers/operationResult";
import { ACQUIRERER_BANK_INITIAL_FUNDS, ISSUER_BANK_INITIAL_FUNDS } from "../scripts";
import { Transaction } from "../transaction";
import { AccountDataType, BankDbFileInfo, BankType, OperationResult, TransactionInfo } from "../types";

const fs = require('fs');

/**
 * Bank JsonFileManager class.
 * 
 * Manages I/O operations to Bank register JSON files.
 */
export class BankJsonFileManager {
    /**
     * File path to the Bank's register.
     */
    private filePath: string;
    /**
     * Directory path to the Bank's register.
     */
    private directoryPath: string;

    constructor(filePath: string, directoryPath: string) {
        if (!this.isValidFilenameExtension(filePath)) { // invalid filename extension
            // reset file path to invalid value
            this.filePath = EMPTY_STRING;
            console.log(consoleLogRed, ERR_INVALID_FILE_EXTENSION);
        }

        this.filePath = filePath;
        this.directoryPath = directoryPath;
    }

    /**
     * Gets the filename extension from a file path.
     * 
     * @param filePath - Path to file.
     *
     * @returns Filename extension string.
     */
    private getFilenameExtension(filePath: string): string | undefined {
        return filePath.split('.').pop();
    }

    /**
     * Checks that a filename extension is valid.
     * A filename extension is valid only if it is 'json'.
     * 
     * @param filePath - Path to file.
     *
     * @returns  Boolean result of validity check operation.
     */
    private isValidFilenameExtension(filePath: string): boolean {
        const filenameExtension = this.getFilenameExtension(filePath);

        return filenameExtension === 'json';
    }

    /**
     * Checks if the file path to the Bank register is valid.
     * File path is invalid if it is an empty string.
     * 
     * @return Void. Throws error if file path invalid.
     */
    private checkValidFilePath() {
        if (this.filePath === EMPTY_STRING) {
            throw new Error(ERR_INVALID_FILE_PATH);
        }
    }

    /**
     * Initializes an emtpy JSON string with empty data info list to a file.
     *
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async initializeJsonFile(bankType: BankType): Promise<OperationResult> {
        this.checkValidFilePath();

        const filePath = this.filePath;

        // empty data initial object to write to file
        const emptyJsonDataObj: BankDbFileInfo = {
            funds: bankType === BANK_ISSUER ? ISSUER_BANK_INITIAL_FUNDS : ACQUIRERER_BANK_INITIAL_FUNDS,
            accounts: []
        };

        // get JSON string to write to file
        const jsonString = JSON.stringify(emptyJsonDataObj, null, 2);

        if (!fs.existsSync(this.directoryPath)) {  // directory doesn't exist
            // create directory
            fs.mkdirSync(this.directoryPath);
        }

        // write the empty data initial object
        return new Promise(function (resolve, reject) {
            fs.writeFile(filePath, jsonString, 'utf-8', function (err: Error) {
                if (err) {
                    resolve(newOperationResult(false, err.message));
                }

                resolve(newOperationResult(true, jsonString));
            });
        });
    }

    /**
     * Overrides a Bank's funds with new value.
     * 
     * @param filePath: Path to Bank file.
     * @param newFunds - New funds value.
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async overrideBankFunds(newFunds: number): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            const filePath = this.filePath;

            // get data currently in file
            const bankData: BankDbFileInfo = await this.readBankDataFileContent();

            // update funds
            bankData.funds = newFunds;

            // json stringify the data
            const bankDataString = JSON.stringify(bankData, null, 2);

            // write the new Bank data
            return new Promise(function (resolve, reject) {
                fs.writeFile(filePath, bankDataString, 'utf-8', function (err: Error) {
                    if (err) {
                        reject(newOperationResult(false, err.message));
                    }

                    resolve(newOperationResult(true, bankDataString));
                });
            });
        } catch (e) {
            return newOperationResult(false, (e as Error).toString());
        }
    }

    /**
     * Overrides a Bank's accounts with new value.
     * 
     * @param newAccounts - New card accounts value.
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    private async overrideBankAccounts(newAccounts: AccountDataType[]): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            const filePath = this.filePath;

            // get data currently in file
            const bankData: BankDbFileInfo = await this.readBankDataFileContent();

            // update Bank Accounts
            bankData.accounts = newAccounts;

            // json stringify the data
            const bankDataString = JSON.stringify(bankData, null, 2);

            // write the new Bank data
            return new Promise(function (resolve, reject) {
                fs.writeFile(filePath, bankDataString, 'utf-8', function (err: Error) {
                    if (err) {
                        resolve(newOperationResult(false, err.message));
                    }

                    resolve(newOperationResult(true, bankDataString));
                });
            });
        } catch (e) {
            return newOperationResult(false, (e as Error).message);
        }
    }

    /**
     * Adds an Account to Bank's file.
     * 
     * @param account - Account to add.
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async addBankAccount(account: AccountDataType): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            const filePath = this.filePath;

            // get data currently in file
            const bankData: BankDbFileInfo = await this.readBankDataFileContent();

            // add Account to Accounts
            bankData.accounts.push(account);

            // stringify data
            const bankDataString = JSON.stringify(bankData, null, 2);

            // write the new Bank data
            return new Promise(function (resolve, reject) {
                fs.writeFile(filePath, bankDataString, 'utf-8', function (err: Error) {
                    if (err) {
                        resolve(newOperationResult(false, err.message));
                    }

                    resolve(newOperationResult(true, bankDataString));
                });
            });
        } catch (e) {
            return newOperationResult(false, (e as Error).message);
        }
    }

    /**
    * Reads data content from Bank file.
    *
    * @returns Promise string result of read from file operation with boolean value indicating success or failure and corresponding message.
    */
    public async readBankDataFileContent(): Promise<BankDbFileInfo> {
        this.checkValidFilePath();

        const filePath = this.filePath;

        // read from file and return the data string
        return new Promise((resolve, reject) => {
            fs.readFile(filePath, { encoding: 'utf-8' }, function (err: any, data: any) {
                if (err) {  // error reading file
                    reject(err);
                }
                // parse data
                try {
                    const parsedBankData = JSON.parse(data);
                    resolve(parsedBankData);
                } catch (e) {
                    reject((e as Error).message);
                }
            })
        });
    }

    /**
     * Gets Bank's Accounts.
     * 
     * @returns Bank's  Accounts.
     */
    public async getBankAccounts(): Promise<AccountDataType[]> {
        this.checkValidFilePath();
        // get data currently in file
        const bankData: BankDbFileInfo = await this.readBankDataFileContent();

        return bankData.accounts;
    }

    /**
     * Finds an Account from a list of Accounts.
     * 
     * @param hashedAccountId - Hashed Account id of the searched Account.
     * @param accounts - List of Accounts in which to search.
     * 
     * @returns Account if found, otherwise throws error.
     */
    public findAccount(hashedAccountId: string, accounts: AccountDataType[]): AccountDataType {
        const account = accounts.find(entry => entry.account.id === hashedAccountId);

        if (!account) { // Account not found.
            throw new Error(ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE);
        }

        return account;
    }

    /**
     * Updates an Account's funds.
     * 
     * @param hashedAccountId - Hashed Account id of the searched Account.
     * @param newFunds - New Account funds.
     * @param bankType - Type of Bank: ISUER or ACQUIRERER.
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async updateAccountFunds(hashedCardAccountId: string, newFunds: number, bankType: BankType): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            // get Accounts in file
            const accounts = await this.getBankAccounts();
            // get Account to update
            const account = this.findAccount(hashedCardAccountId, accounts);
            // update Account funds
            account.funds = newFunds;

            return this.overrideBankAccounts(accounts);
        } catch (e) {
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        }
    }

    /**
     * Updates a Card Account's status (ACTIVE or INACTIVE).
     * 
     * @param hashedAccountId - Hashed Account id of the searched Account.
     * @param newStatus - New status of the Card Account (ACTIVE or INACTIVE).
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async updateCardAccountStatus(hashedCardAccountId: string, newStatus: CardStatuses): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            // get Accounts in file
            const accounts = await this.getBankAccounts();
            // get Account to update
            const account = this.findAccount(hashedCardAccountId, accounts);

            // check if Account is not a Card Account. A PoS Account does not have status key.
            if (!('status' in account.account)) {   // Account is not a Card Account
                throw new Error(ERR_INVALID_KEY);
            }
            account.account.status = newStatus;

            return this.overrideBankAccounts(accounts);
        } catch (e) {
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        }
    }

    /**
     * Updates an Account's new transactions list.
     * 
     * @param hashedAccountId - Hashed id of the ACcount to change.
     * @param newTransactions - New transactions list.
     * @param bankType - Type of Bank: ISSUER or ACQUIRERER.
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async overrideAccountNewTransactions(hashedAccountId: string, newTransactions: TransactionInfo[]): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            // get Accounts in file
            const accounts = await this.getBankAccounts();
            // get Account to update
            const account = this.findAccount(hashedAccountId, accounts);
            // update new transactions list
            account.newTransactions = newTransactions;

            return this.overrideBankAccounts(accounts);
        } catch (e) {
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        }
    }

    /**
     * Removes an approved transaction from an Account's new transactions list.
     * 
     * @param hashedAccountId - Hashed id of Account.
     * @param transactionToRemove - TRansaction to remove.
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async removeAccountTransaction(hashedAccountId: string, transactionToRemove: Transaction): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            // get Accounts in file
            const accounts = await this.getBankAccounts();
            // get Account to update
            const account = this.findAccount(hashedAccountId, accounts);
            // get Account's approved transactions
            const accountApprovedTransactions = account.newTransactions;
            // remove transaction from approved transactions list
            const newApprovedTransactions = accountApprovedTransactions.filter(transaction => transaction.id !== transactionToRemove.getId());
            // update approved transactions list
            account.newTransactions = newApprovedTransactions;

            return this.overrideBankAccounts(accounts);
        } catch (e) {
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        }
    }

    /**
     * Adds a Transaction to an Account's new transactions list.
     * 
     * @param hashedAccountId - Hashed id of Account.
     * @param transactionToAdd - Transaction to add.
     * @param bankType - Type of Bank: ISSUER or ACQUIRERER.
     * 
     * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
     */
    public async addAccountNewTransaction(hashedAccountId: string, transactionToAdd: Transaction, bankType: BankType): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            // get Accounts in file
            const accounts = await this.getBankAccounts();
            // get Account to update
            const account = this.findAccount(hashedAccountId, accounts);
            // get Account's new transactions list
            const accountTransactions = account.newTransactions;
            // format Transaction
            const transactionFormatted: TransactionInfo = transactionToAdd.getTransactionData();
            // update Account's new transactions list
            accountTransactions.push(transactionFormatted);
            account.newTransactions = accountTransactions;

            return this.overrideBankAccounts(accounts);
        } catch (e) {
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        }
    }

    /**
    * Moves an Account's transactions from new transactions list to history list.
    * 
    * @param hashedAccountId - Hashed id of Account.
    * @param transactionsToMove - Id list of the transactions to move to history.
    * 
    * @returns Promise result of write file operation with boolean value indicating success or failure and corresponding message.
    */
    public async moveTransactionsToHistory(hashedAccountId: string, transactionsToMove: string[]): Promise<OperationResult> {
        try {
            this.checkValidFilePath();

            // get Accounts in file
            const accounts = await this.getBankAccounts();
            // get Account to update
            const account = this.findAccount(hashedAccountId, accounts);

            // move transactions that are in the 'move to history' list to history
            const accountTransactionsToMove = account.newTransactions.filter(newTransaction => transactionsToMove.indexOf(newTransaction.id) !== -1);
            // update account history list
            let accountHistory = account.history;
            accountHistory = accountHistory.concat(accountTransactionsToMove);
            account.history = accountHistory;
            // keep transactions that are not in the 'move to history'' list
            account.newTransactions = account.newTransactions.filter(newTransaction => transactionsToMove.indexOf(newTransaction.id) === -1);

            return this.overrideBankAccounts(accounts);
        } catch (e) {
            return newOperationResult(false, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
        }
    }


    /**
     * Checks if a file at a given path exists.
     *
     * @returns Boolean.
     */
    public checkIfPathExists(filePath: string): boolean {
        return fs.existsSync(filePath);
    }
}