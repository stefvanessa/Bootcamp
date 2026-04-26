import { Account } from "../account";
import { CardStatuses } from "../enums";
import { HashManager } from "../hashManager";
import { generateRandomDigitStringSequence } from "../helpers";
import { CardConstructorInfo, CardInfo, CardType } from "../types";


/**
 * Card class used by a Customer to make a payment.
 */
export abstract class Card extends Account {
    private number: string;
    /**
     * Card can be active or inactive.
     * Card is initially inactive; has to be activated by a Bank when issuing it to a Customer.
     */
    private status: CardStatuses;
    /**
     * UTC string of Date when Card was issued to a Customer.
     */
    private issueDate: string;
    private pinCode: string;
    /**
     * Name of the Customer to which the Card is issued.
     */
    private holder: string;
    /**
     * UTC string of Date when Card expires.
     */
    private expireDate: string;
    /**
     * Card type: STANDARD or PREMIUM. Indicates the maximum transaction amount allowed for a single payment.
     */
    private CardType: CardType | undefined;

    constructor(cardInfo: CardConstructorInfo) {
        super();

        // generate random Card number
        const randomCardNumber = generateRandomDigitStringSequence();
        this.number = randomCardNumber;

        // initialize Card status to inactive
        this.status = CardStatuses.inactive;

        this.issueDate = cardInfo.issueDate.toUTCString();
        this.pinCode = cardInfo.pinCode;
        this.holder = cardInfo.holder;
        this.expireDate = cardInfo.expireDate.toUTCString();
    }

    /**
     * Sets Card's type: STANDARD or PREMIUM.
     *
     * @returns Void.
     */
    protected setCardType(CardType: CardType): void {
        this.CardType = CardType;
    }

    /**
     * Activates card - changes its status to 'active'.
     *
     * @returns Void.
     */
    public activate(): void {
        this.status = CardStatuses.active;
    }

    /**
     * Deactivates card - changes its status to 'inactive'.
     *
     * @returns Void.
     */
    public deactivate(): void {
        this.status = CardStatuses.inactive;
    }

    /**
     * Returns Card Info object containing all properties of a Card class instance.
     */
    public getAccountInfo(): CardInfo {
        return {
            id: this.getId(),
            number: this.getNumber(),
            issueDate: this.getIssueDate(),
            pinCode: this.getPinCode(),
            holder: this.getHolder(),
            expireDate: this.getExpireDate(),
            issuerId: this.getIssuerId(),
            status: this.getStatus(),
            cardType: this.getCardType()
        }
    }

    public getNumber() {
        return this.number;
    }

    public getStatus() {
        return this.status;
    }

    public getIssueDate() {
        return this.issueDate;
    }

    public getPinCode() {
        return this.pinCode;
    }

    public getHolder() {
        return this.holder;
    }

    public getExpireDate() {
        return this.expireDate;
    }

    public getCardStatus() {
        return this.status;
    }

    public getCardType() {
        return this.CardType;
    }

    protected getHashedId() {
        const hashManager = HashManager.getInstance();
        const hashedId = hashManager.hashEntry(this.getId());

        return hashedId;
    }
}