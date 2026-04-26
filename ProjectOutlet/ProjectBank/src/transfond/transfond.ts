import chalk from "chalk";
import { Bank, IssuerBank, AcquirererBank } from "../bank";
import { AMOUNT_BUFFER_FUNDS_RECEIVED, AMOUNT_EXTRA_BUFFER_FUNDS_SENT, BANK_ACQUIRERER, BANK_ALREADY_IN_GLOBAL_MAP, BANK_ALREADY_IN_REGISTRAR, BANK_BUFFER_FUNDS_SUCCESSFULLY_UPDATED_IN_REGISTRAR, BANK_ISSUER, BANK_PENDING_APPROVED_TRANSACTIONS_SUCCESSFULLY_UPDATED_IN_REGISTRAR, BANK_SUCCESSFULLY_ADDED_TO_GLOBAL_MAP, BANK_SUCCESSFULLY_ADDED_TO_REGISTRAR, BUFFER_FUNDS_MAX_THRESHOLD, BUFFER_FUNDS_MIN_THRESHOLD, consoleLogCyan, consoleLogGreen, consoleLogMagenta, consoleLogRed, consoleLogYellow, EMPTY_STRING, ERR_BANK_NOT_FOUND_IN_TRANSFOND_REGISTRAR, ERR_COULD_NOT_SEND_BUFFER_FUNDS, ERR_NO_CORRESPONDING_TRANSACTION, NUMBER_ACQUIRERER_BANKS_IN_REGISTRAR, NUMBER_ISSUER_BANKS_IN_REGISTRAR, NUMBER_TOTAL_AMOUNT_PROCESSED_TRANSACTIONS, NUMBER_TOTAL_PROCESSED_TRANSACTIONS, NUMBER_TRANSFOND_EOD, TRANSFOND_NAME } from "../const";
import { MonitorableClass } from "../enums";
import { HashManager } from "../hashManager";
import { newOperationResult } from "../helpers/operationResult";
import { getNetworkRoutingTransaction } from "../helpers/transaction";
import { Monitorable } from "../monitor";
import { Network } from "../network";
import { GlobalAcquirererBanksMap, GlobalIssuerBanksMap } from "../scripts/initialize";
import { BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD, BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD, BANK_TRANSFOND_INITIAL_BUFFER_FUNDS } from "../scripts/initialize/config";
import { ApprovedTransaction, BankType, MonitorableStatistics, OperationResult, TransfondBankInfo, TransfondBankRegistrar } from "../types";

/**
 * Singleton Transfond class. Contains the registar, which contains information about all the Banks that are created and transfers funds at EOD.
 * Is the only class that reads or modifies the GlobalIssuerBanksMap and the GlobalAcquirererBanksMap.
 * 
 */
export class Transfond extends Monitorable {
    // monitorable attributes
    /**
     * Number of Issuer Banks registered to Transfond.
     */
    private noIssuerBanksRegistered: number;
    /**
     * Number of Acquirerer Banks registered to Transfond.
     */
    private noAcquirererBanksRegistered: number;
    /**
     * Total number of Transactions for which funds were sent between Banks at EOD.
     */
    private noTotalProcessedTransactions: number;
    /**
     * Total price amount of Transactions for which funds were sent between Banks at EOD.
     */
    private noTotalAmountProcessedTransactions: number;
    /**
     * Total amount of extra buffer funds sent to Banks.
     */
    private totalExtraBufferFundsSent: number;
    /**
     * Total amount of buffer funds received from Banks.
     */
    private totalBufferFundsReceived: number;
    /**
     * Total number of times Transfond ran the EOD flow.
     */
    protected noTimesTransfondEOD: number;

    /**
    * Singleton Transfond instance.
    */
    static instance: Transfond;

    private name: string;
    /**
    * Transfond registrar containing Acquirerer & Issuer registrars with Bank information mapped to the hashed Bank Id.
    */
    private registrar: Map<BankType, TransfondBankRegistrar>;

    /**
     * Network instance used for routing.
     */
    private network: Network;

    /**
     * List of Transaction for which Transfer funds operation failed.
     */
    private failedTransactions: ApprovedTransaction[];

    /**
     * Hash manager instance to manage hashing ops.
     */
    private hashManager: HashManager;

    private constructor() {
        super(MonitorableClass.transfond);

        this.name = TRANSFOND_NAME;

        this.monitorableClassName = MonitorableClass.transfond;

        // initialize empty Acquirerer and Issuer Banks registrars
        const acqTransfondRegistrar: TransfondBankRegistrar = new Map<string, TransfondBankInfo>();
        const issuerTransfondRegistrar: TransfondBankRegistrar = new Map<string, TransfondBankInfo>();
        this.registrar = new Map<BankType, TransfondBankRegistrar>();

        // set Acquirerer and Issuer registrars
        this.registrar.set(BANK_ACQUIRERER, acqTransfondRegistrar);
        this.registrar.set(BANK_ISSUER, issuerTransfondRegistrar);

        // intiialize failed transactions list
        this.failedTransactions = [];

        // initialize network instance
        this.network = Network.getInstance();
        // initialize hash manager instance
        this.hashManager = HashManager.getInstance();

        // initialize monitorable attributes
        this.noIssuerBanksRegistered = 0;
        this.noAcquirererBanksRegistered = 0;
        this.noTotalProcessedTransactions = 0;
        this.noTotalAmountProcessedTransactions = 0;
        this.totalExtraBufferFundsSent = 0;
        this.totalBufferFundsReceived = 0;
        this.noTimesTransfondEOD = 0;
    }

    /**
     * Creates instance of singleton Transfond class.
     */
    private static createInstance(): void {
        Transfond.instance = new Transfond();
    }

    /**
     * Gets the singleton Transfond class instance.
     */
    public static getInstance(): Transfond {
        if (!Transfond.instance) {
            this.createInstance();

            return Transfond.instance;
        }

        return Transfond.instance;
    }

    /**
     * Gets bank info from the registrar.
     * 
     * @param hashedBankId - Hashed id of searched Bank.
     * @param bankType - TYpe of the Bank - Acquirerer or Issuer.
     *
     * @returns Bank info found in the registrar, undefined if the Bank is not registered.
     */
    private getBankFromRegistrar(hashedBankId: string, bankType: BankType): TransfondBankInfo | undefined {
        const reg = this.registrar.get(bankType);

        return reg!.get(hashedBankId);
    }

    /**
     * Gets a Bank's buffer funds value in the registrar.
     * 
     * @param hashedBankId - Hashed id of the searched Bank.
     * 
     * @returns Value of Bank's buffer funds in the registrar.
     */
    public getBankBufferFunds(hashedBankId: string, bankType: BankType) {
        try {
            // get bank in registrar
            const bank = this.getBankFromRegistrar(hashedBankId, bankType);

            // return buffer funds value
            if (!bank) { // Bank not found in the registrar
                throw new Error(ERR_BANK_NOT_FOUND_IN_TRANSFOND_REGISTRAR);
            }

            return bank.bufferFunds;
        } catch (e) {
            console.log(consoleLogRed, (e as Error).message);
        }
    }

    /**
     * Adds a Bank's info to the registrar.
     * 
     * @param hashedBankId - Hashed id of searched Bank.
     * @param bankType - Type of the Bank - Acquirerer or Issuer.
     * @param bankInfo - Bank's information.
     *
     * @returns Void.
     */
    private addToBankRegistrar(hashedBankId: string, bankType: BankType, bankInfo: TransfondBankInfo): void {
        const bankReg = this.registrar.get(bankType);

        bankReg!.set(hashedBankId, bankInfo);
    }

    /**
     * Deletes a Bank from the registrar.
     * 
     * @param hashedBankId - Hashed id of searched Bank.
     * @param bankType - TYpe of the Bank - Acquirerer or Issuer.
     *
     * @returns Void.
     */
    private deleteFromBankRegistrar(hashedBankId: string, bankType: BankType): void {
        const bankReg = this.registrar.get(bankType);

        bankReg!.delete(hashedBankId);
    }

    /**
     * Checks if a Bank is registered in the registrar.
     * 
     * @param bankHashedId - Hashed id of searched Bank.
     * @param bankType - Bank type of searched Bank.
     * 
     * @returns Boolean indicating if the Bank is registered.
     */
    private checkBankInRegistrar(bankHashedId: string, bankType: BankType) {
        return this.getBankFromRegistrar(bankHashedId, bankType);
    }

    /**
     * Registers a bank by adding it to the Transfond registrar.
     *
     * @returns Operation result with message and success or failure boolean result.
     */
    public registerBank(bank: Bank): OperationResult {
        try {
            // get bank info
            const bankHashedId = this.hashManager.hashEntry(bank.getId());
            const bankType = bank.getBankType();
            const initialBankInfo: TransfondBankInfo = {
                type: bankType,
                name: bank.getName(),
                approvedTransactions: [],
                bufferFunds: BANK_TRANSFOND_INITIAL_BUFFER_FUNDS
            };

            if (this.checkBankInRegistrar(bankHashedId, bankType)) { // bank already registered in the registrar
                return newOperationResult(false, BANK_ALREADY_IN_REGISTRAR);
            }

            // add bank to registrar
            this.addToBankRegistrar(bankHashedId, bankType, initialBankInfo);

            // add bank to local bank instances db
            let addToGlobalBankMapResult: OperationResult = newOperationResult(false, EMPTY_STRING);
            if (bankType === BANK_ACQUIRERER) { // bank issuer
                addToGlobalBankMapResult = this.addToGlobalAcquirererBankMap((bank as unknown as AcquirererBank));  // add bank to local bank db
            } else if (bankType === BANK_ISSUER) { // bank acquirerer
                addToGlobalBankMapResult = this.addToGlobalIssuerBankMap((bank as IssuerBank));  // add bank to local bank db
            }

            if (!addToGlobalBankMapResult.result) {   // acquirerer bank already in global issuer bank map
                this.deleteFromBankRegistrar(this.hashManager.hashEntry(bank.getId()), bank.getBankType());

                return addToGlobalBankMapResult;
            }

            // increment monitorable attributes
            if (bank.getBankType() === BANK_ISSUER) {
                this.noIssuerBanksRegistered += 1;
            } else {
                this.noAcquirererBanksRegistered += 1;
            }

            return newOperationResult(true, BANK_SUCCESSFULLY_ADDED_TO_REGISTRAR);
        } catch (e) {
            return newOperationResult(false, (e as Error).message);
        }
    }

    /**
     * Adds an Issuer Bank to the local Issuer Bank database.
     *
     * @returns Operation result with message and success or failure boolean result.
     */
    public addToGlobalIssuerBankMap(issuerBank: IssuerBank): OperationResult {
        if (GlobalIssuerBanksMap.has(this.hashManager.hashEntry((issuerBank.getId())))) { // bank already in local db
            return newOperationResult(false, BANK_ALREADY_IN_GLOBAL_MAP);
        }

        GlobalIssuerBanksMap.set(this.hashManager.hashEntry(issuerBank.getId()), issuerBank);

        return newOperationResult(true, BANK_SUCCESSFULLY_ADDED_TO_GLOBAL_MAP);
    }

    /**
     * Adds an Acquirerer Bank to the local Acquirerer Bank database.
     *
     * @returns Operation result with message and success or failure boolean result.
     */
    public addToGlobalAcquirererBankMap(acquirererBank: AcquirererBank): OperationResult {
        if (GlobalAcquirererBanksMap.has(this.hashManager.hashEntry(acquirererBank.getId()))) { // bank already in local db
            return newOperationResult(false, BANK_ALREADY_IN_GLOBAL_MAP);
        }
        GlobalAcquirererBanksMap.set(this.hashManager.hashEntry(acquirererBank.getId()), acquirererBank);

        return newOperationResult(true, BANK_SUCCESSFULLY_ADDED_TO_GLOBAL_MAP);
    }

    /**
     * Updates Bank's info in the Transfond registrar.
     *
     * @param hashedBankId - hashed Id of the bank of which info to update.
     * @param updateFn - Update callback function to update bankInfo.
     * @param bankTYpe - TYpe of the Bank: ISSUER or ACQUIRERER.
     * 
     * @returns Operation result with message and success or failure boolean result.
     */
    private updateBankInfo(hashedBankId: string, updateFn: (bankInfo: TransfondBankInfo) => string, bankType: BankType): OperationResult {
        // get bank info from Transfond registrar
        const bankInfo = this.getBankFromRegistrar(hashedBankId, bankType);

        if (!bankInfo) {  // bank not in the Transfond registrar
            return newOperationResult(false, ERR_BANK_NOT_FOUND_IN_TRANSFOND_REGISTRAR);
        }

        // apply update callback function to bank info and get the resulted message
        const updateMessage = updateFn(bankInfo);
        const updatedBankInfo = bankInfo;

        // update bank info in the Transfond registrar
        this.addToBankRegistrar(hashedBankId, bankType, updatedBankInfo);

        return newOperationResult(true, updateMessage);
    }

    /**
     * Updates a Bank's buffer funds.
     * 
     * @param hashedBankId - Hashed id of the searched Bank.
     * @param funds - New Bank funds.
     * @param bankType - Type of the Bank.
     * 
     * @returns Operation result with boolean value, message and hashed bank id.
     */
    public updateBankInfoBufferFunds(hashedBankId: string, funds: number, bankType: BankType): OperationResult {
        return this.updateBankInfo(hashedBankId, (bankInfo) => { bankInfo.bufferFunds = funds; return BANK_BUFFER_FUNDS_SUCCESSFULLY_UPDATED_IN_REGISTRAR }, bankType);
    }

    /**
     * Updates a Bank's approved transactions.
     * 
     * @param hashedBankId - Hashed id of the searched Bank.
     * @param approvedTransactions - New Bank approved transactions.
     * @param bankType - Type of the Bank.
     * 
     * @returns Operation result with boolean value, message and hashed bank id.
     */
    public updateBankInfoApprovedTransactions(hashedBankId: string, approvedTransactions: ApprovedTransaction[], bankType: BankType): OperationResult {
        return this.updateBankInfo(hashedBankId, (bankInfo) => { bankInfo.approvedTransactions = approvedTransactions; return BANK_PENDING_APPROVED_TRANSACTIONS_SUCCESSFULLY_UPDATED_IN_REGISTRAR }, bankType);
    }

    /** 
     * Checks each Issuer Bank's buffer funds to be above BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD.
     * If below BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD, Bank is called to add funds.
     * 
     * @returns Promise with type void. Throws error if encounters errors.
     */
    public async checkIssuerBankBufferFundsMin(): Promise<void> {
        console.log(consoleLogCyan, "\t[>] Checking Issuer Banks' buffer funds min threshold... ");

        // get issuer registrar
        const issReg = this.registrar.get(BANK_ISSUER);

        // check each issuer bank registered to transfond
        for (const [hashedBankId, bankInfo] of issReg!.entries()) {
            const bankBufferFunds = bankInfo.bufferFunds;

            if (bankBufferFunds < BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD) {
                // console.log(consoleLogRed, "\t[!] Insufficient buffer funds.");
                // get routing Transaction
                const transaction = getNetworkRoutingTransaction(hashedBankId, BANK_ISSUER);

                // get Issuer Bank from Network
                const issuerBank = (this.network.routing(transaction, BANK_ISSUER) as IssuerBank);

                // calculate difference
                const diff = BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD - bankBufferFunds;

                console.log("\t\tCalling Issuer Bank " + issuerBank.getName() + " to add buffer funds...");
                // call Bank for funds
                const issuerSendBufferFundsResult = await issuerBank.sendBufferFundsToTransfond(bankBufferFunds, diff);

                if (!issuerSendBufferFundsResult.result) {
                    console.log(consoleLogRed, '\t\t' + ERR_COULD_NOT_SEND_BUFFER_FUNDS);
                }
                console.log(consoleLogGreen, "\t\tIssuer Bank " + issuerBank.getName() + " added buffer funds.");

                // increment monitorable buffer funds received attribute
                this.totalBufferFundsReceived += diff;
            }
        }
    }

    /** 
     * Checks Bank's buffer funds if they are above BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD.
     * If above BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD, difference is sent to Bank.
     * 
     * @returns Promise with type void. Throws error if encounters errors.
     */
    private async checkBankBufferFundsMax(): Promise<void> {
        console.log(consoleLogCyan, "\t[>] Checking Bank's buffer funds max threshold...");

        // get issuer and acquirerer registrars
        const issReg = this.registrar.get(BANK_ISSUER);
        const acqReg = this.registrar.get(BANK_ACQUIRERER);

        // merge them
        const mergedMap = new Map([...issReg!, ...acqReg!]);

        // check each bank registered to transfond
        for (const [hashedBankId, bankInfo] of mergedMap.entries()) {
            const bankBufferFunds = bankInfo.bufferFunds;

            if (bankBufferFunds > BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD) {
                // get routing Transaction
                const transaction = getNetworkRoutingTransaction(hashedBankId, bankInfo.type);

                let bank: Bank;
                // get Bank from Network
                if (bankInfo.type === BANK_ISSUER) {
                    bank = (this.network.routing(transaction, BANK_ISSUER) as IssuerBank);
                } else {
                    bank = (this.network.routing(transaction, BANK_ACQUIRERER) as AcquirererBank);
                }

                // calculate difference
                const diff = bankBufferFunds - BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD;

                console.log("\t\tCalling Bank " + bank.getName() + " to receive extra buffer funds...");
                // call Bank for funds
                await bank.receiveExtraBufferFundsFromTransfond(bankBufferFunds, diff);
                console.log(consoleLogGreen, "\t\tBank " + bank.getName() + " received extra buffer funds.");

                // increment monitorable extra buffer funds sent attribute
                this.totalExtraBufferFundsSent += diff;
            }
        }
    }

    /**
     * Groups appoved transactions from all banks by bank type (ISSUER and ACQUIRERER).
     * 
     * @returns Map of approved transactions of Banks grouped by bank type (ACQUIRERER or ISSUER).
     */
    private groupBankApprovedTransactionsByType(): Map<string, ApprovedTransaction[]> {
        let groupedMap = new Map<string, ApprovedTransaction[]>();
        let acquirererApprovedTransactions: ApprovedTransaction[] = [];
        let issuerApprovedTransactions: ApprovedTransaction[] = [];

        // get issuer and acquirerer registrars
        const acqReg = this.getAcquirererRegistrar();
        const issReg = this.getIssuerRegistrar();

        // aggregate acquirerer approved transactions
        for (const bankInfo of acqReg!.values()) {
            acquirererApprovedTransactions = acquirererApprovedTransactions.concat(bankInfo.approvedTransactions);
        }

        // aggregate issuer approved transactions
        for (const bankInfo of issReg!.values()) {
            issuerApprovedTransactions = issuerApprovedTransactions.concat(bankInfo.approvedTransactions);
        }

        // set approved transactions by bank type
        groupedMap.set(BANK_ACQUIRERER, acquirererApprovedTransactions);
        groupedMap.set(BANK_ISSUER, issuerApprovedTransactions);

        return groupedMap;
    }

    /**
     * Gets the Issuer and Acquirerer Banks approved transactions from the registrar at EOD.
     * 
     * @returns Issuer and Acquirerer approved transactions to process at EOD.
     */
    private getBanksApprovedTransactionsFromRegistrar(): { acquirererApprovedTransactions: ApprovedTransaction[] | undefined, issuerApprovedTransactions: ApprovedTransaction[] | undefined } {
        // group banks approved transactions by type
        const groupedMap = this.groupBankApprovedTransactionsByType();

        // get issuer and acquirerer transactions
        let acquirererApprovedTransactions = groupedMap.get(BANK_ACQUIRERER);
        let issuerApprovedTransactions = groupedMap.get(BANK_ISSUER);

        return {
            acquirererApprovedTransactions,
            issuerApprovedTransactions
        };
    }

    /**
     * Transfers funds between Banks' buffer funds at EOD.
     * 
     * @returns Promise with void value. Throws error if encountering errors.
     */
    private async transferFunds(): Promise<void> {
        console.log(consoleLogCyan, "\t[>] Transfond transferring funds...")

        const { acquirererApprovedTransactions, issuerApprovedTransactions } = this.getBanksApprovedTransactionsFromRegistrar();

        // iterate through acquirerer transactions
        for (const acquirererTransaction of acquirererApprovedTransactions!) {
            // check each acquirerer transaction has a corresponding issuer transaction
            let correspondingTransactionFound = 0;

            for (const issuerTransaction of issuerApprovedTransactions!) {
                if (acquirererTransaction.transactionId === issuerTransaction.transactionId) {
                    correspondingTransactionFound = 1;  // corresponding issuer transaction found
                    break;
                }
            }

            let correspondingIssuerTransaction: ApprovedTransaction | undefined;

            if (!correspondingTransactionFound) { // corresponding issuer transaction not found for the acquirerer transaction
                console.log(consoleLogRed, ERR_NO_CORRESPONDING_TRANSACTION);

                // search for the corresponding transaction in the previously failed tranactions
                const searchedTransaction = this.failedTransactions.find(failedTransaction => failedTransaction.transactionId === acquirererTransaction.transactionId)

                if (searchedTransaction) {  // transaction found in previously failed transactions
                    correspondingIssuerTransaction = searchedTransaction;

                    // remove transaction from failed transactions
                    const searchedTransactionIndex = this.failedTransactions.indexOf(searchedTransaction);
                    this.failedTransactions.splice(searchedTransactionIndex, 1);
                } else {
                    // add to failed transactions list
                    this.failedTransactions.push(acquirererTransaction);
                    continue;
                }
            } else {    // corresponding issuer transaction found; get it from the issuer approved transactions list
                correspondingIssuerTransaction = issuerApprovedTransactions!.find(issuerTransaction => issuerTransaction.transactionId === acquirererTransaction.transactionId);
            }

            // corresponding transaction was found => transfer funds
            // get acquirerer and issuer registers
            const acqReg = this.getAcquirererRegistrar();
            const issReg = this.getIssuerRegistrar();

            // get banks info from the registrar
            let acquirererBankInfo = acqReg!.get(acquirererTransaction.acquirererId);
            let issuerBankInfo = issReg!.get(acquirererTransaction.issuerId);

            if (!acquirererBankInfo || !issuerBankInfo) {   // issuer or acquirerer bank not found in the registrar
                console.log(consoleLogRed, ERR_BANK_NOT_FOUND_IN_TRANSFOND_REGISTRAR);
                // add to failed transactions list
                this.failedTransactions.push(acquirererTransaction);
                this.failedTransactions.push(correspondingIssuerTransaction!);
                continue;
            }

            // get transaction amount
            const transactionAmount = acquirererTransaction.amount;

            if (issuerBankInfo!.bufferFunds < transactionAmount) {  // issuer bank doesn't have enough buffer funds to transfer; call to send extra buffer funds
                // get routing Transaction
                const transaction = getNetworkRoutingTransaction(correspondingIssuerTransaction!.issuerId, BANK_ISSUER);

                // get Issuer Bank from Network
                const issuerBank = (this.network.routing(transaction, BANK_ISSUER) as IssuerBank);

                console.log("\tCalling Issuer Bank " + issuerBank.getName() + " to add buffer funds...");
                const diff = transactionAmount - issuerBankInfo!.bufferFunds;
                // call Bank for funds
                const issuerSendBufferFundsResult = await issuerBank.sendBufferFundsToTransfond(issuerBankInfo!.bufferFunds, diff);

                if (!issuerSendBufferFundsResult.result) {  // issuer bank couldn't not add to the buffer funds.
                    console.log(consoleLogRed, '\t\t' + ERR_COULD_NOT_SEND_BUFFER_FUNDS);

                    // add failed transactions
                    this.failedTransactions.push(acquirererTransaction);
                    this.failedTransactions.push(correspondingIssuerTransaction!);

                    return;
                }
                console.log(consoleLogGreen, "\t\tIssuer Bank " + issuerBank.getName() + " added buffer funds.");

                // increment monitorable buffer funds received attribute
                this.totalBufferFundsReceived += diff;
            }

            // remove the approved transaction from the bank info after successful funds transfer
            acquirererBankInfo!.approvedTransactions = acquirererBankInfo!.approvedTransactions.filter(t => t.transactionId !== acquirererTransaction.transactionId);
            issuerBankInfo!.approvedTransactions = issuerBankInfo!.approvedTransactions.filter(t => t.transactionId !== acquirererTransaction.transactionId);

            // update bank's buffer funds in the registrar
            acquirererBankInfo!.bufferFunds += transactionAmount;
            issuerBankInfo!.bufferFunds -= transactionAmount;
            this.addToBankRegistrar(acquirererTransaction.acquirererId, BANK_ACQUIRERER, acquirererBankInfo!);
            this.addToBankRegistrar(acquirererTransaction.issuerId, BANK_ISSUER, issuerBankInfo!);

            // increment monitorable attribute of total processed transactions
            this.noTotalProcessedTransactions += 1;
            this.noTotalAmountProcessedTransactions += transactionAmount;
        }
        if (acquirererApprovedTransactions?.length) {
            if (!this.failedTransactions.length) {
                console.log(consoleLogGreen, "\t[>] Transfond transferred funds.");
            } else {
                console.log("\t[>] Transfond transferred funds.");
            }
        } else {
            console.log("\t[>] No new approved transactions at EOD to transfer funds for.");
        }
    }

    /**
     * Checks Bank's in the registrar buffer funds to be in the MIN and MAX thresholds.
     * If they are not, the Bank is called to either add buffer funds or to receive the difference.
     * 
     * @returns Promise with void value. Throws error if encountering errors.
     */
    private async checkBankBufferFunds(): Promise<void> {
        // Transfond checks Issuer Banks's buffer funds in the registrar to be above MIN
        await this.checkIssuerBankBufferFundsMin();

        // Transfond checks Banks's buffer funds in the registrar to be less than MAX
        await this.checkBankBufferFundsMax();
    }

    /**
     * Calls Banks to send their approved transactions at EOD.
     * 
     * @returns Promise with void value. Throws error if encountering errors.
     */
    private async callBanksToTransferApprovedTransactions(): Promise<void> {
        try {
            // get all banks send approved transactions promises
            const banksSendApprovedTransactionsPromises = await this.getBanksSendApprovedTransactionsPromises();
            // console.log(banksSendApprovedTransactionsPromises)

            console.log(consoleLogCyan, "\t[>] Banks sending approved transactions to Transfond...");

            // run each send funds method
            await Promise.allSettled(banksSendApprovedTransactionsPromises);
            console.log(consoleLogCyan, "\t[>] Banks sent approved transactions to Transfond.");
        }
        catch (e) {
            console.log(consoleLogRed, (e as Error).message);
            throw e
        }
    }

    /**
     * Gets the instances of the Banks that are registered in the registrar.
     * 
     * @returns The Issuer and Acquirerer Banks registered in the registrar.
     */
    private getBanksInstances(): { issuerBankInstances: IssuerBank[], acquirererBankInstances: AcquirererBank[] } {
        // issuer bank instances list
        const issuerBankInstances: Array<IssuerBank> = [];
        // acquirerer bank instances list
        const acquirererBankInstances: Array<AcquirererBank> = [];

        // get issuer and acquirerer registrars
        const issReg = this.getIssuerRegistrar();
        const acqReg = this.getAcquirererRegistrar();


        // get issuer bank instances
        for (const issuerHashedBankId of issReg!.keys()) {
            const routingTransaction = getNetworkRoutingTransaction(issuerHashedBankId, BANK_ISSUER);

            const issuerBank = (this.network.routing(routingTransaction, BANK_ISSUER) as IssuerBank);
            issuerBankInstances.push(issuerBank);
        }

        // get acquirerer bank instances
        for (const acquirererHashedBankId of acqReg!.keys()) {
            const routingTransaction = getNetworkRoutingTransaction(acquirererHashedBankId, BANK_ACQUIRERER);

            const acquirererBank = (this.network.routing(routingTransaction, BANK_ACQUIRERER) as AcquirererBank);
            acquirererBankInstances.push(acquirererBank);
        }

        return {
            issuerBankInstances,
            acquirererBankInstances
        }
    }

    /**
     * Gets all of the bank's send approved tranactions promises in a list.
     */
    private getBanksSendApprovedTransactionsPromises(): Promise<OperationResult>[] {
        // get Banks instances
        const { issuerBankInstances, acquirererBankInstances } = this.getBanksInstances();

        // get acquirerer bank send approved transactions promises list
        const acquirererBankSendApprovedTransactionsPromises = acquirererBankInstances.map(acquirererBankInstance => acquirererBankInstance.sendApprovedTransactionsToTransfond());

        // get issuer bank send approved transactions promises list
        const issuerBankSendApprovedTransactionsPromises = issuerBankInstances.map(issuerBankInstance => issuerBankInstance.sendApprovedTransactionsToTransfond());

        // get all banks send approved transactions promises
        const banksSendApprovedTransactionsPromises = acquirererBankSendApprovedTransactionsPromises.concat(issuerBankSendApprovedTransactionsPromises);

        return banksSendApprovedTransactionsPromises;
    }

    /**
     * Runs the EOD flow.
     * It checks the buffer funds of the Bank's to be in the MIN and MAX thresholds,
     * calls the banks to send their approved transactions at EOD and transfers funds between banks.
     * 
     * @returns Promise with void value. Throws error if encountering errors.
     */
    public async runEODFlow(): Promise<void> {
        try {
            // increase monitorable EOD number of times attribute
            this.noTimesTransfondEOD += 1;

            console.log(chalk.bold.black.bgBlueBright("\t[>] Transfond running EOD flow..."));

            // check bank's buffer funds to be in MIN and MAX thresholds
            await this.checkBankBufferFunds();

            // call banks to transfer their approve dtransactions at EOD
            await this.callBanksToTransferApprovedTransactions();

            // do transfer funds operation
            await this.transferFunds();

            if (this.failedTransactions.length) {
                console.log("\tFailed transfer funds transactions number: " + this.failedTransactions.length);
            }
        } catch (e) {
            console.log(consoleLogRed, (e as Error).message);
        }
    }

    /**
     * @returns The Transfond registrar containing the Issuer and Acquirerer registrars. 
     */
    public getRegistrar(): Map<BankType, TransfondBankRegistrar> {
        return this.registrar;
    }

    /**
     * @returns The Transfond Acquirerer registrar.
     */
    private getAcquirererRegistrar() {
        return this.getRegistrar().get(BANK_ACQUIRERER);
    }

    /**
     * @returns The Transfond Issuer registrar.
     */
    private getIssuerRegistrar() {
        return this.getRegistrar().get(BANK_ISSUER);
    }

    /**
     * Method to get class relevant statistics.
     * 
     * @returns Transfond statistics object.
     */
    protected getStatistics(): MonitorableStatistics {
        return {
            [NUMBER_TOTAL_AMOUNT_PROCESSED_TRANSACTIONS]: this.noTotalAmountProcessedTransactions,
            [AMOUNT_EXTRA_BUFFER_FUNDS_SENT]: this.totalExtraBufferFundsSent,
            [AMOUNT_BUFFER_FUNDS_RECEIVED]: this.totalBufferFundsReceived,
            [NUMBER_TOTAL_PROCESSED_TRANSACTIONS]: this.noTotalProcessedTransactions,
            [BUFFER_FUNDS_MIN_THRESHOLD]: BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD,
            [BUFFER_FUNDS_MAX_THRESHOLD]: BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD,
            [NUMBER_ISSUER_BANKS_IN_REGISTRAR]: this.noIssuerBanksRegistered,
            [NUMBER_ACQUIRERER_BANKS_IN_REGISTRAR]: this.noAcquirererBanksRegistered,
            [NUMBER_TRANSFOND_EOD]: this.noTimesTransfondEOD
        };
    }

    public getName() {
        return this.name;
    }
}