import { Bank } from "../bank";
import { MixedTypeBank } from "../bank/mixedTypeBank";
import { ACQUIRERER_OP_TYPE_RECEIVE, ACQUIRERER_OP_TYPE_RETURN, BANK_ACQUIRERER, BANK_ISSUER, BANK_MIXED, CARD_TYPE_PREMIUM, CARD_TYPE_STANDARD, OPERATION_DECREMENT, OPERATION_INCREMENT, TRANSACTION_INSTANT, TRANSACTION_NORMAL, UPDATE_ACCOUNT_OP_TYPE_ADD_TRANSACTION, UPDATE_ACCOUNT_OP_TYPE_CLEAR_NEW_TRANSACTIONS, UPDATE_ACCOUNT_OP_TYPE_FUNDS, UPDATE_ACCOUNT_OP_TYPE_MOVE_TRANSACTIONS_TO_HISTORY, UPDATE_ACCOUNT_OP_TYPE_REMOVE_TRANSACTION, UPDATE_ACCOUNT_OP_TYPE_STATUS } from "../const";
import { BankCustomer } from "../customer";
import { CardStatuses, TransactionStatuses } from "../enums";

// Card
/**
 * Type of a Card - STANDARD or PREMIUM.
 * Card Type indicates max transfer allowed per transaction.
 */
export type CardType = typeof CARD_TYPE_STANDARD | typeof CARD_TYPE_PREMIUM;
/**
 * Card Info provided when an Issuer Bank creates a new Card Account.
 * customer - Instance of the Customer.
 * cardType - Type of the Card (STANDARD or PREMIUM).
 * cardInfo - Card info used to create new Card.
 */
export type CardAccountInfo = {
    customer: BankCustomer,
    cardType: CardType,
    cardInfo: CardConstructorInfo
}
/**
 * Card Info needed to create a new Card.
 * issueDate - Date on which Card was issued.
 * pinCode - Pin code of card.
 * holder - Customer's name.
 * expireDate - Date  when Card expires.
 */
export type CardConstructorInfo = {
    issueDate: Date,
    pinCode: string,
    holder: string,
    expireDate: Date,
}
/**
 * Card Info containing all properties of a Card class instance.
 */
export type CardInfo = {
    id: string,
    number: string,
    issueDate: string,
    pinCode: string,
    holder: string,
    expireDate: string,
    issuerId: string,
    status: CardStatuses,
    cardType: CardType | undefined
}

// Bank
/**
 * Type of a basic Bank - ISSUER or ACQUIRERER.
 * Issuer Banks issue Cards to Customers and authorize Transactions.
 * Acquirerer Banks issue PoS to Outlets and authorize Outlets.
 */
export type BasicBankType = typeof BANK_ISSUER | typeof BANK_ACQUIRERER;
/**
 * Type of a Bank - ISSUER or ACQUIRERER or MIXED.
 * Issuer Banks issue Cards to Customers and authorize Transactions, is basic type of Bank.
 * Acquirerer Banks issue PoS to Outlets and authorize Outlets, is basic type of Bank.
 * Mixed Type Banks have both an Issuer and an Acquirerer instance with the same name and id.
 */
export type BankType = typeof BANK_ISSUER | typeof BANK_ACQUIRERER | typeof BANK_MIXED;
/**
 * Type returned by the Bank factory, indicating it cand create either a basic type bank (ISSUER or ACQUIRERER),
 * or a Mixed Type Bank which has an Issuer and Acquirerer instance.
 */
export type BankLike = Bank | MixedTypeBank;
/**
 * Bank Info saved in the Transfond registrar.
 * type - The type of the Bank: ISSUER or ACQUIRERER.
 * name - Name of the Bank.
 * approvedTransactions - List of approved transactions to send funds by Transfond at EOD.
 * bufferFunds - Amount of buffer funds a Bank has in the Transfond.
 */
export type TransfondBankInfo = {
    type: BankType;
    name: string,
    approvedTransactions: ApprovedTransaction[],
    bufferFunds: number
}
/**
 * Bank Info provided when creating a new Bank.
 * name - Name of the Bank.
 * address - Address of the Bank.
 * funds - Initial funds of the Bank.
 */
export type BankConstructorInfo = {
    name: string,
    address: string,
    funds: number
}
/**
 * Format of the data saved to a Bank register file.
 * funds - Bank's current funds.
 * accounts - List of Accounts created by the Bank with their respective info.
 */
export type BankDbFileInfo = {
    funds: number,
    accounts: AccountDataType[]
}
/**
 * Type of operation that modifies an Acquirerer Bank's funds by the Mixed Type Bank parent in case of INSTANT transaction.
 * ACQUIRERER_OP_TYPE_RECEIVE - Acquirerer receives funds from Mixed parent in case of successful INSTANT transaction.
 * ACQUIRERER_OP_TYPE_RETURN - Acquirerer returns funds to Mixed parent in case of Customer cancelling INSTANT transaction.
 */
export type AcquirererModifyFundsOpType = typeof ACQUIRERER_OP_TYPE_RECEIVE | typeof ACQUIRERER_OP_TYPE_RETURN;

// Point of Sale
/**
 * PoS Info containing all properties of a PoS class instance.
 */
export type PoSInfo = {
    id: string,
    issuerId: string
}

// Transaction
/**
 * Type of Transaction: INSTANT or PENDING.
 * Instant transaction is processed instantly by the Mixed Type Bank Parents - funds are moved instantly.
 * Pending transaction is processed at EOD by Transfond - funds are moved by Transfond.
 */
export type TransactionType = typeof TRANSACTION_INSTANT | typeof TRANSACTION_NORMAL;
/**
 * Transaction Info provided when creating a new Transaction.
 * creationDate - Date when Transaction was created.
 * amount - Price of transaction.
 * description - Transaction description string.
 * note - Transactio nnote string.
 * payeeAccount - CardInfo with hashed id and issuerId.
 * targetAccount - PoSInfo with hashed id and issuerId.
 */
export type TransactionConstructorInfo = {
    creationDate: Date,
    amount: number,
    description: string,
    note: string,
    payeeAccount: CardInfo,
    targetAccount: PoSInfo
}
/**
 * Format of Approved Transaction sent by Banks to Transfond at EOD to transfer funds.
 * transactionId - Id of Transaction.
 * amount - Price of Transaction.
 * issuerId - Hashed id of Issuer Bank of Card on Transaction.
 * acquirererId - Hashed id of Acquirerer Bank of PoS on Transaction.
 */
export type ApprovedTransaction = {
    transactionId: string,
    amount: number,
    issuerId: string,
    acquirererId: string,
}
/**
 * Contains all properties of a Transaction class instance.
 * id - Transaction id.
 * type - Transaction type (INSTANT or PENDING).
 * creationDate - Date string of when the Transaction was created.
 * processDate - Date string of when the Transaction was processed.
 * status - Current status in the payment flow of the Transaction.
 * amount - Price of Transaction.
 * description - String description of Transaction.
 * note - String note of Transaction.
 * payeeAccount - Card data with which the payment was made.
 * targetAccount - PoS data to which the payment was made.
 */
export type TransactionInfo = {
    id: string,
    type: TransactionType,
    creationDate: string,
    processDate: string | null,
    status: TransactionStatuses,
    amount: number,
    description: string,
    note: string,
    payeeAccount: CardInfo,
    targetAccount: PoSInfo
};

// Bill
/**
 * Format of Bill - contains the Transaction for which the Bill was created in JSON string format.
 */
export type BillType = {
    transaction: string // JSON string
}

// Customer
/**
 * Customer info provided when creating a new Customer instance.
 * name - Name of Customer.
 * age - Age of Customer.
 */
export type CustomerConstructorInfo = {
    name: string,
    age: number
}
/**
 * Format of a Customer's cancel signal.
 * Object containing aborted boolean property that indicates if Customer cancelled the payment or not.
 */
export type CancelSignalType = {
    aborted: boolean
};

// Account
/**
 * The format in which the Accounts (Card or PoS) are saved in the Bank register file.
 * account - Account's info - Card or PoS.
 * funds - Funds in Account.
 * newTransactions - Pending transactions made by Account before being processed by Transfond at EOD.
 * history - Transactions made by Account that have already been processed by Transfond.
 */
export type AccountDataType = {
    account: AccountInfo,   // acount data
    funds: number,  // account funds
    newTransactions: TransactionInfo[] // new transactions until EOD,
    history: TransactionInfo[]    // new Transactions move here after Transfond does transfer funds at EOD
}
/**
 * Account Info.
 * An Account can be a Card or a Pos, so the Account Info is Card Info or PoS Info.
 */
export type AccountInfo = CardInfo | PoSInfo;
/**
 * Indicates what type of updating to do to an Account's data.
 * Used by Banks to indicate what properties of an Account to modify.
 * UPDATE_ACCOUNT_OP_TYPE_FUNDS - Modify Account's funds.
 * UPDATE_ACCOUNT_OP_TYPE_CLEAR_NEW_TRANSACTIONS - Clear Account's new transactions list.
 * UPDATE_ACCOUNT_OP_TYPE_STATUS - Modify Card Account's status.
 * UPDATE_ACCOUNT_OP_TYPE_REMOVE_TRANSACTION - Remove a transaction from Account's new transactions list.
 * UPDATE_ACCOUNT_OP_TYPE_ADD_TRANSACTION - Add a transaction to Account's new transactions list.
 * UPDATE_ACCOUNT_OP_TYPE_MOVE_TRANSACTIONS_TO_HISTORY - Move Account's new transactions to history.
 * 
 */
export type UpdateAccountOpType = typeof UPDATE_ACCOUNT_OP_TYPE_FUNDS | typeof UPDATE_ACCOUNT_OP_TYPE_CLEAR_NEW_TRANSACTIONS | typeof UPDATE_ACCOUNT_OP_TYPE_STATUS | typeof UPDATE_ACCOUNT_OP_TYPE_REMOVE_TRANSACTION | typeof UPDATE_ACCOUNT_OP_TYPE_ADD_TRANSACTION | typeof UPDATE_ACCOUNT_OP_TYPE_MOVE_TRANSACTIONS_TO_HISTORY;

// Misc
/**
 * Format of a plain object.
 * A plain object has a string key, and a value that can be a number or a string.
 */
export type plainObject = {
    [key: string]: number | string
}
/**
 * Type returned by a method which does an operation that can succeed or fail.
 * result - Boolean indicating success or failure of operation.
 * message - String indicating reason of failure (or message on success).
 */
export type OperationResult = {
    result: boolean,
    message: string
}
/**
 * Type of operation used to modify a numeric value (INCREMENT or DECREMENT).
 * INCREMENT - Do increment of value.
 * DECREMENT - Do decrement of value.
 */
export type NumericValueOperationType = typeof OPERATION_INCREMENT | typeof OPERATION_DECREMENT;

// Product
/**
 * Product info provided when creating a new Product.
 * name - Name of Product.
 * price - Price of Product.
 */
export type ProductInfo = {
    name: string,
    price: number
}

// Transfond
/**
 * Format of the Transfond registrar in which it saves registered Bank info.
 * Collection of hashed Bank ids mapped to their info.
 */
export type TransfondBankRegistrar = Map<string, TransfondBankInfo>;

// Monitor
/**
 * Format of the statistics sent to the Monitor by a Monitorable class.
 * Statistics are in the form of a string key with a numeric value.
 */
export type MonitorableStatistics = {
    [key: string]: number | string
}