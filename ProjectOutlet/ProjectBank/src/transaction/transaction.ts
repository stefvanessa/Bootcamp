import { TransactionStatuses } from "../enums";
import { CardInfo, PoSInfo, TransactionConstructorInfo, TransactionInfo, TransactionType } from "../types";
import { Identifiable } from "../identifiable/identifiableAbstractClass";
import { DEFAULT_TRANSFER_TYPE } from "../const";

/**
 * Payment functionality artefact; is created by PoS.
 */
export class Transaction extends Identifiable {
    /**
     * Transaction type (INSTANT or PENDING).
     */
    private type: TransactionType;
    /**
     * UTC string of Date when transaction was created.
     */
    private creationDate: string;
    private status: TransactionStatuses;
    private amount: number;
    /**
     * UTC string of Date when transaction was processed.
     */
    private processDate: string | null;
    private description: string;
    private note: string;
    /**
     * Hashed Customer Card data
     */
    private payeeAccount: CardInfo;
    /**
     * Hashed Outlet PoS Info
     */
    private targetAccount: PoSInfo;

    constructor(transactionInfo: TransactionConstructorInfo) {
        super();

        // initialize Transaction type
        this.type = DEFAULT_TRANSFER_TYPE;
        this.creationDate = transactionInfo.creationDate.toUTCString();
        this.processDate = null;

        // initialize Transaction status to created
        this.status = TransactionStatuses.created;
        this.amount = transactionInfo.amount;
        this.description = transactionInfo.description;
        this.note = transactionInfo.note;
        this.payeeAccount = transactionInfo.payeeAccount;
        this.targetAccount = transactionInfo.targetAccount;
    }

    public updateProcessDate(processDate: Date) {
        this.processDate = processDate.toUTCString();
    }

    public getStatus() {
        return this.status;
    }

    public getType() {
        return this.type;
    }

    public setType(type: TransactionType) {
        this.type = type;
    }

    /**
     * If the Transaction is approved or denied, also updates the process date field of the Transaction.
     * 
     * @param status - New status to set Transaction to.
     */
    public setStatus(status: TransactionStatuses) {
        this.status = status;

        if (status === TransactionStatuses.approved || status === TransactionStatuses.denied) {
            this.processDate = new Date().toUTCString();
        }
    }

    /**
     * Gets hashed Customer Card data.
     */
    public getPayeeAccount(): CardInfo {
        return this.payeeAccount;
    }

    /**
     * Gets hashed Outlet PoS data.
     */
    public getTargetAccount(): PoSInfo {
        return this.targetAccount;
    }

    public getAmount() {
        return this.amount;
    }

    /**
     * @returns Transaction info in JSON string format.
     */
    public toJSON(): string {
        return JSON.stringify(this.getTransactionData(), null, 2);
    }

    /**
     * Gets information object with Transaction properties.
     * @returns Object with Transaction properties.
     */
    public getTransactionData(): TransactionInfo {
        return {
            id: this.getId(),
            type: this.type,
            creationDate: this.creationDate,
            processDate: this.processDate,
            status: this.status,
            amount: this.amount,
            description: this.description,
            note: this.note,
            payeeAccount: this.payeeAccount,
            targetAccount: this.targetAccount
        }
    }

    public setPayeeAccount(payeeAccount: CardInfo) {
        this.payeeAccount = payeeAccount;
    }

    public setTargetAccount(targetAccount: PoSInfo) {
        this.targetAccount = targetAccount;
    }

    public getCreationDate() {
        return this.creationDate;
    }
}