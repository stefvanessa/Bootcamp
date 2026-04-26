console.log = function () { }
import { test, expect, describe, beforeAll } from '@jest/globals';
import { AcquirererBank, BankFactory, IssuerBank } from '../src/bank';
import { initializeGlobalBanksMaps } from '../src/scripts';
import { BANK_ACQUIRERER, BANK_ISSUER, bankAIssuerInfo, defaultCardInfo, defaultPoSInfo, EMPTY_STRING, ERR_BANK_NOT_FOUND_IN_GLOBAL_MAP, bankDAcquirererInfo } from '../src/const';
import { Transaction } from '../src/transaction';
import { TransactionConstructorInfo } from '../src/types';
import { Network } from '../src/network';
import { HashManager } from '../src/hashManager';

let bankFactory: BankFactory;
let bankAIssuerBank: IssuerBank;
let bankDAcquirererBank: AcquirererBank;

let mockTransaction: Transaction;
let mockTransactionInfo: TransactionConstructorInfo = {
    creationDate: new Date(),
    amount: 25,
    description: '',
    note: '',
    payeeAccount: defaultCardInfo,
    targetAccount: defaultPoSInfo
};

let network: Network;
let hashManager: HashManager;

beforeAll(async () => {
    initializeGlobalBanksMaps();

    bankFactory = BankFactory.getInstance();
    bankAIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankAIssuerInfo) as IssuerBank);
    bankDAcquirererBank = (await bankFactory.createBank(BANK_ACQUIRERER, bankDAcquirererInfo) as AcquirererBank);

    mockTransactionInfo.payeeAccount.issuerId = bankAIssuerBank['getHashedId']();
    mockTransactionInfo.targetAccount.issuerId = bankDAcquirererBank['getHashedId']();
    mockTransaction = new Transaction(mockTransactionInfo);

    network = Network.getInstance();
});

describe('Network ', () => {
    test('routes Transaction to Issuer Bank', () => {
        expect(() => { network.routing(mockTransaction, BANK_ISSUER); }).not.toThrow();

        const routedIssuerBank = network.routing(mockTransaction, BANK_ISSUER);
        expect(routedIssuerBank instanceof IssuerBank).toBe(true);
    });

    test('routes PoS to issuer Acquirerer Bank', () => {
        expect(() => { network.routing(mockTransaction, BANK_ACQUIRERER); }).not.toThrow();

        const routedAcquirererBank = network.routing(mockTransaction, BANK_ACQUIRERER);
        expect(routedAcquirererBank instanceof AcquirererBank).toBe(true);
    });

    test('doesn\'t route Bank if it doesn\'t find the Bank on the Transaction', () => {
        // mock invalid issuer id of card on transaction
        mockTransactionInfo.payeeAccount.issuerId = EMPTY_STRING;

        expect(() => { network.routing(mockTransaction, BANK_ISSUER); }).toThrow(ERR_BANK_NOT_FOUND_IN_GLOBAL_MAP);
    });
});