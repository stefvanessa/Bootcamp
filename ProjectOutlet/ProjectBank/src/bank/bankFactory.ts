import { BANK_ACQUIRERER, BANK_ISSUER, BANK_MIXED, ERR_COULD_NOT_WRITE_TO_BANK_REGISTER } from "../const";
import { BankConstructorInfo, BankType, BankLike } from "../types";
import { AcquirererBank } from "./acquirererBank";
import { IssuerBank } from "./issuerBank";
import { MixedTypeBank } from "./mixedTypeBank";


/**
 * Bank factory Singleton class used to create Banks.
 */
export class BankFactory {
    static instance: BankFactory;

    private constructor() { }

    /**
     * Creates instance of singleton BankFactory class.
     */
    private static createInstance(): void {
        BankFactory.instance = new BankFactory();
    }

    /**
     * Gets the singleton BankFactory class instance.
     */
    public static getInstance(): BankFactory {
        if (!BankFactory.instance) {
            this.createInstance();
        }

        return BankFactory.instance;
    }

    /**
     * Method to create a Bank based on a Bank type.
     * 
     * @param bankType - Bank type of Bank (ISSUER or ACQUIRERER or MIXED).
     * @param bankInfo - Bank info.
     * 
     * @returns Created Bank.
     */
    public async createBank(bankType: BankType, bankInfo: BankConstructorInfo): Promise<BankLike> {
        let initializeBankDataResult;

        switch (bankType) {
            case BANK_ISSUER:
                // create Issuer Bank
                const issuerBank = new IssuerBank(bankInfo);

                // initialize Bank register file
                initializeBankDataResult = await issuerBank.initializeBankFile();

                if (!initializeBankDataResult.result) { // error creating Bank file
                    throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
                }

                return issuerBank;
            case BANK_ACQUIRERER:
                // create Acquirerer Bank
                const acquirererBank = new AcquirererBank(bankInfo);

                // initialize Bank register file
                initializeBankDataResult = await acquirererBank.initializeBankFile();

                if (!initializeBankDataResult.result) { // error creating Bank file
                    throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
                }

                return acquirererBank;
            case BANK_MIXED:
                // create MixedTypeBank
                const mixedTypeBank = new MixedTypeBank(bankInfo);

                // initialize Bank's Issuer instance register file
                initializeBankDataResult = await mixedTypeBank.getIssuerInstance().initializeBankFile();

                if (!initializeBankDataResult.result) { // error creating Bank file
                    throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
                }

                // initialize Bank's Acquirerer instance register file
                initializeBankDataResult = await mixedTypeBank.getAcquirererInstance().initializeBankFile();

                if (!initializeBankDataResult.result) { // error creating Bank file
                    throw new Error(ERR_COULD_NOT_WRITE_TO_BANK_REGISTER);
                }

                return mixedTypeBank;
        }
    }
}