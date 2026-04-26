import { BANK_ISSUER, defaultCardInfo, defaultPoSInfo, defaultTransactionInfo } from "../const";
import { Transaction } from "../transaction";
import { ApprovedTransaction, BankType, TransactionInfo } from "../types";

/**
 * Creates an object in Approved Transaction format from a Transaction.
 */
export function createApprovedTransaction(transaction: TransactionInfo): ApprovedTransaction {
    return {
        transactionId: transaction.id,
        amount: transaction.amount,
        issuerId: transaction.payeeAccount.issuerId,
        acquirererId: transaction.targetAccount.issuerId,
    }
}

/**
 * Creates a sample Transaction used to do network routing for the searched Bank with hashed id hashedBankId.
 * 
 * @param hashedBankId - Hashed id of the searched Bank.
 * @param bankType - Type of the Bank.
 * 
 * @returns Sample transaction with hashed bank id to be used for Network routing.
 */
export function getNetworkRoutingTransaction(hashedBankId: string, bankType: BankType): Transaction {
    const transaction = new Transaction(defaultTransactionInfo);

    // set issuer id of transaction to the hashed id of the searched Bank
    if (bankType === BANK_ISSUER) {
        let cardInfo = defaultCardInfo;
        cardInfo.issuerId = hashedBankId;

        transaction.setPayeeAccount(cardInfo);
    } else {
        let posInfo = defaultPoSInfo;
        posInfo.issuerId = hashedBankId;

        transaction.setTargetAccount(posInfo);
    }

    return transaction;
}