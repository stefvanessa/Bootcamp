import { CardStatuses } from "../enums";
import { ISSUER_BANK_INITIAL_FUNDS, ACQUIRERER_BANK_INITIAL_FUNDS, MIXED_TYPE_BANK_INITIAL_FUNDS } from "../scripts";
import { ApprovedTransaction, BankConstructorInfo, CardConstructorInfo, CardInfo, CustomerConstructorInfo, PoSInfo, ProductInfo, TransactionConstructorInfo } from "../types";
import { EMPTY_STRING } from "./const";
import { v4 as uuidv4 } from 'uuid';

// Date
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);

// Card
export const defaultCardConstructorInfo: CardConstructorInfo = {
    issueDate: new Date(),
    pinCode: EMPTY_STRING,
    holder: EMPTY_STRING,
    expireDate: tomorrow
};
export const defaultCardInfo: CardInfo = {
    id: EMPTY_STRING,
    number: EMPTY_STRING,
    issueDate: EMPTY_STRING,
    pinCode: EMPTY_STRING,
    holder: EMPTY_STRING,
    expireDate: EMPTY_STRING,
    issuerId: EMPTY_STRING,
    status: CardStatuses.active,
    cardType: undefined
}

// Product
const KEYBOARD_PRICE = 23;
const CHAIR_PRICE = 13;
const JACKET_PRICE = 59;

export const keyboard: ProductInfo = {
    name: 'keyboard',
    price: KEYBOARD_PRICE
}
export const chair: ProductInfo = {
    name: 'chair',
    price: CHAIR_PRICE
}
export const jacket: ProductInfo = {
    name: 'jacket',
    price: JACKET_PRICE
}

// Customer
export const defaultCustomerInfo: CustomerConstructorInfo = {
    name: 'John Doe',
    age: 24
}

// Bank
const DEFAULT_BANK_ADDRESS = 'Address';

// Issuer Bank
export const bankAIssuerInfo: BankConstructorInfo = {
    name: 'Bank A',
    address: DEFAULT_BANK_ADDRESS,
    funds: ISSUER_BANK_INITIAL_FUNDS
}
export const bankBIssuerInfo: BankConstructorInfo = {
    name: 'Bank B',
    address: DEFAULT_BANK_ADDRESS,
    funds: ISSUER_BANK_INITIAL_FUNDS
}

// Acquirerer Bank
export const bankDAcquirererInfo: BankConstructorInfo = {
    name: 'Bank D',
    address: DEFAULT_BANK_ADDRESS,
    funds: ACQUIRERER_BANK_INITIAL_FUNDS
}
export const bankEAcquirererInfo: BankConstructorInfo = {
    name: 'Bank E',
    address: DEFAULT_BANK_ADDRESS,
    funds: ACQUIRERER_BANK_INITIAL_FUNDS
}

// Mixed Type Bank
export const bankCMixedTypeInfo: BankConstructorInfo = {
    name: 'Bank C',
    address: DEFAULT_BANK_ADDRESS,
    funds: MIXED_TYPE_BANK_INITIAL_FUNDS
}

// PoS
export const defaultPoSInfo: PoSInfo = {
    id: EMPTY_STRING,
    issuerId: EMPTY_STRING
}

// Transaction
export const defaultTransactionInfo: TransactionConstructorInfo = {
    creationDate: new Date(),
    amount: 0,
    description: EMPTY_STRING,
    note: EMPTY_STRING,
    payeeAccount: defaultCardInfo,
    targetAccount: defaultPoSInfo
};
export const sampleApprovedTransaction: ApprovedTransaction = {
    transactionId: EMPTY_STRING,
    amount: 50,
    issuerId: EMPTY_STRING,
    acquirererId: EMPTY_STRING,
};

// UUIDV4
export const defaultUUIDV4 = uuidv4();

// Statistics
export const EMPTY_STATISTIC = '-';