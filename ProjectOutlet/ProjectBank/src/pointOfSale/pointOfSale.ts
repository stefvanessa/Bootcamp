import { Account } from "../account";
import { Card } from "../card";
import { HashManager } from "../hashManager";
import { PointOfSaleStatuses } from "../enums";
import { Transaction } from "../transaction";
import { CardInfo, PoSInfo, TransactionConstructorInfo } from "../types";
import { EMPTY_STRING, ERR_POS_BUSY } from "../const";


/**
 * Point of Sale class used by an Outlet to process payments by creating Transactions.
 */
export class PointOfSale extends Account {
    private status: PointOfSaleStatuses;
    private hashManager: HashManager;

    constructor() {
        super();

        // initialize PoS status to available
        this.status = PointOfSaleStatuses.available;
        this.hashManager = HashManager.getInstance();
    }

    /**
     * Checks if PoS's status is available.
     *
     * @returns Boolean value indicating if PoS's status is available.
     */
    public isPoSAvailable(): boolean {
        return this.status === PointOfSaleStatuses.available;
    }

    /**
     * Emits a Transaction with Card, PoS and Order info.
     * 
     * @param card - Customer's card to pay with.
     * @param orderPrice - Price of order to pay.
     *
     * @returns Transaction with Card, PoS and Order info. 
     */
    public startPayment(card: Card, orderPrice: number): Transaction {
        if (this.getStatus() === PointOfSaleStatuses.inProgress) {   // PoS payment already ongoing
            throw new Error(ERR_POS_BUSY);
        }
        // update PoS status
        this.setStatus(PointOfSaleStatuses.inProgress);
        // get Card info
        const transactionCardInfo = this.getTransactionCardInfo(card);
        // create Transaction
        const posTransaction = this.getTransaction(transactionCardInfo, orderPrice);
        // reset PoS status
        this.setStatus(PointOfSaleStatuses.available);

        return posTransaction;
    }

    /**
     * Hashes id and issuerId of Card info, leaving the rest of the info unchanged.
     *
     * @returns Card info with hashed id and issuerId.
     */
    public getTransactionCardInfo(card: Card): CardInfo {
        // gte hash manager instance
        const hashManager = HashManager.getInstance();
        // get Card Account info
        const cardInfo: CardInfo = card.getAccountInfo();
        // hash ids
        const hashedCardId = hashManager.hashEntry(cardInfo.id);
        const hashedCardIssuerId = hashManager.hashEntry(cardInfo.issuerId);
        // update Card info ids
        cardInfo.id = hashedCardId;
        cardInfo.issuerId = hashedCardIssuerId;

        return cardInfo;
    }

    /**
     * Creates a transaction with Card, PoS and Order info. 
     * 
     * @param hashedCardData - Hashed Customer Card data.
     * @param orderPrice - Price of order to pay.
     * 
     * @returns Transaction with Card, PoS and Order info. 
     */
    public getTransaction(hashedCardData: CardInfo, orderPrice: number): Transaction {
        // get hash manager instance
        const hashManager = HashManager.getInstance();
        const hashedPoSInfo: PoSInfo = hashManager.hashObject(this.getAccountInfo());   // object with hashed id and issuerId of PoS

        // set Transaction data
        let transactionConstructorInfo: TransactionConstructorInfo = {
            creationDate: new Date(),
            amount: orderPrice,
            description: EMPTY_STRING,
            note: EMPTY_STRING,
            payeeAccount: hashedCardData,
            targetAccount: hashedPoSInfo
        };

        // create Transaction
        const newTransaction = new Transaction(transactionConstructorInfo);
        return newTransaction;
    }

    /**
     * Returns PoS Info object containing all properties of a Card class instance.
     */
    public getAccountInfo(): PoSInfo {
        return {
            id: this.getId(),
            issuerId: this.getIssuerId()
        };
    }

    public getStatus(): PointOfSaleStatuses {
        return this.status;
    }

    public setStatus(status: PointOfSaleStatuses) {
        this.status = status;
    }

    protected getHashedId() {
        return this.hashManager.hashEntry(this.getId());
    }
}