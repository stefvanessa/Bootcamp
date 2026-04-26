import { BankFactory, IssuerBank } from "../bank";
import { MixedTypeBank } from "../bank/mixedTypeBank";
import { bankCMixedTypeInfo, BANK_ISSUER, BANK_MIXED, bankAIssuerInfo, bankBIssuerInfo } from "../const";
import { BankConstructorInfo } from "../types";

/**
 * Creates an Issuer Bank with name Bank A.
 */
export async function createBankAIssuerBank(): Promise<IssuerBank> {
    const bankFactory = BankFactory.getInstance();

    let bankABankInfo: BankConstructorInfo = bankAIssuerInfo;
    let bankAIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankABankInfo) as IssuerBank);
    console.log("[>] Created new Issuer Bank " + bankAIssuerBank.getName() + ".");
    
    return bankAIssuerBank;
}
/**
 * Creates an Issuer Bank with name Bank B.
 */
export async function createBankBIssuerBank(): Promise<IssuerBank> {
    const bankFactory = BankFactory.getInstance();

    let bankBBankInfo: BankConstructorInfo = bankBIssuerInfo;
    let bankBIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankBBankInfo) as IssuerBank);
    console.log("[>] Created new Issuer Bank " + bankBIssuerBank.getName() + ".");
    
    return bankBIssuerBank;
}
/**
 * Creates a Mixed Type Bank with name Bank C.
 */
export async function createBankCMixedTypeBank(): Promise<MixedTypeBank> {
    const bankFactory = BankFactory.getInstance();

    let bankCBankInfo: BankConstructorInfo = bankCMixedTypeInfo;
    let bankCMixedTypeBank = (await bankFactory.createBank(BANK_MIXED, bankCBankInfo) as MixedTypeBank);
    console.log("[>] Created new Mixed Bank " + bankCBankInfo.name + ".");

    return bankCMixedTypeBank;
}