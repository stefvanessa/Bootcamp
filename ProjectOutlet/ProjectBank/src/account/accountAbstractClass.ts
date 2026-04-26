import { ACCOUNT_INIT_ID_STRING } from "../const";
import { Identifiable } from "../identifiable";
import { AccountInfo } from "../types";

/**
 * Account abstract class that is the base class of Card and PoS.
 * Holds the issuer id of the Bank that created the Account.
 */
export abstract class Account extends Identifiable {
    /**
     * Id of the Bank that created the Account. Initialized with empty string.
     */
    private issuerId: string;

    constructor() {
        super();
        this.issuerId = ACCOUNT_INIT_ID_STRING;
    }

    public setIssuerId(issuerId: string) {
        this.issuerId = issuerId;
    }

    public getIssuerId() {
        return this.issuerId;
    }

    /**
     * Returns Account Info object containing properties of interest of an Account instance.
     * To be implemented by extending classes.
     */
    public abstract getAccountInfo(): AccountInfo;
}