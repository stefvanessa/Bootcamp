console.log = function () { }
import { test, expect, describe, beforeAll, afterEach, jest } from '@jest/globals';
import { AcquirererBank, BankFactory } from '../src/bank';
import { bankCMixedTypeInfo, BANK_ACQUIRERER, BANK_MIXED, defaultCardInfo, defaultPoSInfo, EMPTY_STRING, ERR_OUTLET_POS_NOT_INITIALIZED, bankEAcquirererInfo, POS_ALREADY_ISSUED, bankDAcquirererInfo } from '../src/const';
import { Outlet } from '../src/mocks';
import { initializeGlobalBanksMaps } from '../src/scripts';
import { Transaction } from '../src/transaction';
import { BillType, TransactionConstructorInfo } from '../src/types';
import { newOperationResult } from '../src/helpers';
import { BankStates, TransactionStatuses } from '../src/enums';
import { MixedTypeBank } from '../src/bank/mixedTypeBank';

let bankFactory: BankFactory;
let bankAAcquirererBank: AcquirererBank;
let bankEAcquirererBank: AcquirererBank;

let bankCMixedTypeBank: MixedTypeBank;
let bankCAcquirererBank: AcquirererBank;

let outletBankA: Outlet;
let outletBankE: Outlet;
let outletWithoutPos: Outlet;

let mockTransaction: Transaction;

let mockTransactionInfo: TransactionConstructorInfo = {
    creationDate: new Date(),
    amount: 0,
    description: '',
    note: '',
    payeeAccount: defaultCardInfo,
    targetAccount: defaultPoSInfo
};

const mockBill: BillType = {
    transaction: EMPTY_STRING
};

let spy;

beforeAll(async () => {
    initializeGlobalBanksMaps();

    bankFactory = BankFactory.getInstance();
    bankAAcquirererBank = (await bankFactory.createBank(BANK_ACQUIRERER, bankDAcquirererInfo) as AcquirererBank);
    bankEAcquirererBank = (await bankFactory.createBank(BANK_ACQUIRERER, bankEAcquirererInfo) as AcquirererBank);

    bankCMixedTypeBank = (await bankFactory.createBank(BANK_MIXED, bankCMixedTypeInfo) as MixedTypeBank);
    bankCAcquirererBank = bankCMixedTypeBank.getAcquirererInstance();

    outletBankA = new Outlet(EMPTY_STRING);
    outletBankE = new Outlet(EMPTY_STRING);
    outletWithoutPos = new Outlet(EMPTY_STRING);

    await bankEAcquirererBank.createPoSAccount(outletBankE);

    mockTransaction = new Transaction(mockTransactionInfo);
});

describe('Acquirerer Bank ', () => {
    test('creates Account and issues PoS for Outlet', async () => {
        // check initially pos is not initialized
        expect(() => { outletBankA.getPoS(); }).toThrow(ERR_OUTLET_POS_NOT_INITIALIZED);

        await bankAAcquirererBank.createPoSAccount(outletBankA);

        // pos was issued to outlet
        expect(() => { outletBankA.getPoS(); }).not.toBe(undefined);
        expect(() => { outletBankA.getPoS(); }).not.toThrow(ERR_OUTLET_POS_NOT_INITIALIZED);

        // account was added in the local bank accounts file
        const bankABankAccounts = await bankAAcquirererBank['bankJsonFileManager'].getBankAccounts();
        expect(bankAAcquirererBank['bankJsonFileManager'].findAccount(outletBankA.getPoS()['getHashedId'](), bankABankAccounts)).not.toBe(undefined);
    });

    test('authorizes Outlet is Outlet PoS is issued by Bank', async () => {
        mockTransaction.setTargetAccount({ id: bankEAcquirererBank['getHashedId'](), issuerId: bankEAcquirererBank['getHashedId']() });
        jest.spyOn(bankEAcquirererBank as any, 'forwardTransactionToIssuerBank').mockImplementation(async () => mockBill);
        jest.spyOn(bankEAcquirererBank as any, 'incrementAccountFunds').mockImplementation(async () => newOperationResult(true, EMPTY_STRING));

        await expect(bankEAcquirererBank.authorizeOutlet(mockTransaction, outletBankE)).resolves.toBe(mockBill);
    });

    test('receives funds instantly if Transaction is instant', async () => {
        // get mixed type bank acquirerer instance
        const bankCAcquirererInstance = bankCMixedTypeBank.getAcquirererInstance();
        const acquirererInstanceInitialFunds = bankCAcquirererInstance.getFunds();

        expect(acquirererInstanceInitialFunds).toBe(bankCMixedTypeInfo.funds);

        // create mock transaction
        const mockTransactionAmount = 20;
        mockTransactionInfo.amount = mockTransactionAmount;

        mockTransaction = new Transaction(mockTransactionInfo);

        // skip bank file update
        jest.spyOn(bankCMixedTypeBank as any, 'addTransactionToInstancesNewTransactions').mockImplementation(() => Promise.resolve(newOperationResult(true, EMPTY_STRING)));

        // receives instant transaction
        await bankCMixedTypeBank.processInstantTransaction(mockTransaction);

        // check funds were added to acquirerer
        const acquirererInstanceUpdatedFunds = bankCAcquirererInstance.getFunds();

        expect(acquirererInstanceUpdatedFunds).toBe(bankCMixedTypeInfo.funds + mockTransactionAmount);
    });

    test('doesn\'t create new Account for Outlet that already has a PoS issued', async () => {
        spy = jest.spyOn(console, 'log');
        await bankAAcquirererBank.createPoSAccount(outletBankA);
        expect(spy).toHaveBeenCalledWith(POS_ALREADY_ISSUED);
    })

    test('goes out of service if can\'t add new account to the Bank DB', async () => {
        jest.spyOn(bankAAcquirererBank as any, 'addAccountData').mockImplementation(() => Promise.resolve(newOperationResult(false, EMPTY_STRING)));

        await bankAAcquirererBank.createPoSAccount(outletWithoutPos);

        expect(bankAAcquirererBank.getBankState()).toBe(BankStates.outOfService);
    });

    test('doesn\'t authorize Outlet if Outlet doesn\'t have PoS issued by Bank', async () => {
        expect(mockTransaction.getStatus()).not.toEqual(TransactionStatuses.denied);

        jest.spyOn(bankEAcquirererBank['network'], 'transferFailedTransactionToIssuer').mockImplementation(async (mockTransaction) => newOperationResult(true, EMPTY_STRING));
        jest.spyOn(bankEAcquirererBank['network'] as any, 'transferFailedTransactionForIssuerBill').mockImplementation(async (mockTransaction) => newOperationResult(true, EMPTY_STRING));

        await bankEAcquirererBank.authorizeOutlet(mockTransaction, outletBankA);

        expect(mockTransaction.getStatus()).toEqual(TransactionStatuses.denied);
    });
});

afterEach(() => {
    jest.restoreAllMocks();

    mockTransaction.setTargetAccount({ id: EMPTY_STRING, issuerId: EMPTY_STRING });
});