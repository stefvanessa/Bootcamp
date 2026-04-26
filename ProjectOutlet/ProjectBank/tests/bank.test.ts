console.log = function () { }
import { jest, test, expect, describe, beforeAll, afterEach } from '@jest/globals';
import { IssuerBank, BankFactory, AcquirererBank } from '../src/bank';
import { CARD_TYPE_STANDARD, bankAIssuerInfo, BANK_ISSUER, bankBIssuerInfo, defaultCustomerInfo, defaultUUIDV4, BANK_MIXED, bankCMixedTypeInfo, defaultCardInfo, defaultPoSInfo, EMPTY_STRING, ERR_BANK_REGISTER_TO_TRANSFOND_FAILURE, TRANSACTION_NORMAL } from '../src/const';
import { initializeGlobalBanksMaps } from '../src/scripts';
import { ApprovedTransaction, TransactionConstructorInfo, TransfondBankRegistrar } from '../src/types';
import { BankCustomer } from '../src/customer';
import { Transfond } from '../src/transfond';
import { createCardAccount } from '../src/helpers/issuerBank';
import { MixedTypeBank } from '../src/bank/mixedTypeBank';
import { Transaction } from '../src/transaction';
import { newOperationResult } from '../src/helpers';
import { Card } from '../src/card';
import { BankStates, TransactionStatuses } from '../src/enums';
import { Outlet } from '../src/mocks';
import { BANK_TRANSFOND_INITIAL_BUFFER_FUNDS } from '../src/scripts/initialize/config';

let transfond: Transfond;
let transfondIssuerRegistrar: TransfondBankRegistrar;

let bankFactory: BankFactory;
let bankAIssuerBank: IssuerBank;
let bankBIssuerBank: IssuerBank;

let bankCMixedTypeBank: MixedTypeBank;
let bankCIssuerBank: IssuerBank;
let bankCAcquirererBank: AcquirererBank;

let customer: BankCustomer;
let customerCard: Card;

let nrBanksCreatedPreTests: number = 0;

let mockApprovedTransaction: ApprovedTransaction = {
    transactionId: defaultUUIDV4,
    amount: 0,
    issuerId: defaultUUIDV4,
    acquirererId: defaultUUIDV4
}

let mockTransactionInfo: TransactionConstructorInfo = {
    creationDate: new Date(),
    amount: 0,
    description: '',
    note: '',
    payeeAccount: defaultCardInfo,
    targetAccount: defaultPoSInfo
};

let mockTransaction: Transaction;

let outlet: Outlet;

let spy;

beforeAll(async () => {
    initializeGlobalBanksMaps();

    transfond = Transfond.getInstance();

    transfondIssuerRegistrar = transfond['getIssuerRegistrar']()!;

    bankFactory = BankFactory.getInstance();

    bankBIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankBIssuerInfo) as IssuerBank);
    nrBanksCreatedPreTests = 1;

    customer = new BankCustomer(defaultCustomerInfo);

    await createCardAccount(bankBIssuerBank, customer, CARD_TYPE_STANDARD);

    customerCard = customer.getCard();

    bankCMixedTypeBank = (await bankFactory.createBank(BANK_MIXED, bankCMixedTypeInfo) as MixedTypeBank);

    bankCIssuerBank = bankCMixedTypeBank.getIssuerInstance();
    bankCAcquirererBank = bankCMixedTypeBank.getAcquirererInstance();

    mockTransaction = new Transaction(mockTransactionInfo);

    outlet = new Outlet(EMPTY_STRING);

    nrBanksCreatedPreTests = 2;
});

describe('Bank ', () => {
    test('registers to Transfond', async () => {
        // get initial registrar size
        let initialTransfondIssuerRegistrarSize = transfondIssuerRegistrar.size;

        expect(initialTransfondIssuerRegistrarSize).toBe(nrBanksCreatedPreTests);

        // create bank and add it to registrar
        bankAIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankAIssuerInfo) as IssuerBank);

        // get bank info in registrar after adding it to registrar
        const bankABankInfoInUpdatedRegistrar = transfondIssuerRegistrar.get(bankAIssuerBank['getHashedId']());

        // get updated registrar size
        let updatedTransfondIssuerRegistrarSize = transfondIssuerRegistrar.size;

        // bank is in registrar
        expect(updatedTransfondIssuerRegistrarSize).toBe(nrBanksCreatedPreTests + 1);
        expect(bankABankInfoInUpdatedRegistrar).not.toBe(undefined);

        // verify fields of bank info in registrar
        expect(bankABankInfoInUpdatedRegistrar?.type).toBe(BANK_ISSUER);
        expect(bankABankInfoInUpdatedRegistrar?.name).toBe(bankAIssuerInfo.name);
        expect(bankABankInfoInUpdatedRegistrar?.bufferFunds).toBe(BANK_TRANSFOND_INITIAL_BUFFER_FUNDS);
        expect(bankABankInfoInUpdatedRegistrar?.approvedTransactions).toStrictEqual([]);
    });

    test('creates a local Bank DB', async () => {
        // read file of already created bank and check it has content
        const bankBBankDataFile = await bankBIssuerBank['bankJsonFileManager'].readBankDataFileContent();

        expect(bankBBankDataFile).not.toBe(undefined);
        expect(bankBBankDataFile.funds).not.toBe(undefined);
        expect(bankBBankDataFile.accounts).not.toBe(undefined);
    });

    test('sends approved transactions to Transfond', async () => {
        // mock bankB issuer bank having one approved transaction at EOD
        jest.spyOn(bankBIssuerBank as any, 'getPendingApprovedTransactions').mockImplementation(() => Promise.resolve(mockApprovedTransaction));

        const sendApprovedTransactionsResult = await bankBIssuerBank.sendApprovedTransactionsToTransfond();

        expect(sendApprovedTransactionsResult.result).toBe(true);
    });

    test('is out of service if it can\'t send approved transactions to Transfond at EOD', async () => {
        // set initial Bank state to inService
        jest.replaceProperty(bankBIssuerBank as any, 'bankState', BankStates.inService);

        // mock transfond update bank info failure
        jest.spyOn(transfond, 'updateBankInfoApprovedTransactions').mockImplementation(() => newOperationResult(false, EMPTY_STRING));
        expect(bankBIssuerBank.getBankState()).toBe(BankStates.inService);

        // try sending approved transactions to transfond
        await bankBIssuerBank.sendApprovedTransactionsToTransfond();

        // check bank is out of service
        expect(bankBIssuerBank.getBankState()).toBe(BankStates.outOfService);

        bankBIssuerBank['setBankState'](BankStates.inService);
    });

    test('is in \'settlement\' state when sending approved transactions to Transfond', async () => {
        // set initial Bank state to inService
        jest.replaceProperty(bankBIssuerBank as any, 'bankState', BankStates.inService);

        // spy Bank's set state method
        spy = jest.spyOn(bankBIssuerBank as any, 'setBankState');

        // mock internal methods
        jest.spyOn(bankBIssuerBank as any, 'getPendingApprovedTransactions').mockImplementation(async () => []);
        jest.spyOn(transfond, 'updateBankInfoApprovedTransactions').mockImplementation(() => newOperationResult(true, EMPTY_STRING));

        // call send approved transactions method
        await bankBIssuerBank.sendApprovedTransactionsToTransfond();
        expect(spy).toHaveBeenNthCalledWith(1, BankStates.settlement);
    });

    test('is back to previous state before \'settlement\' after finished sending approved transactions to Transfond', async () => {
        // set initial Bank state to inService
        jest.replaceProperty(bankBIssuerBank as any, 'bankState', BankStates.outOfService);

        // spy Bank's set state method
        spy = jest.spyOn(bankBIssuerBank as any, 'setBankState');

        // mock internal methods
        jest.spyOn(bankBIssuerBank as any, 'getPendingApprovedTransactions').mockImplementation(async () => []);
        jest.spyOn(transfond, 'updateBankInfoApprovedTransactions').mockImplementation(() => newOperationResult(true, EMPTY_STRING));

        // call send approved transactions method
        await bankBIssuerBank.sendApprovedTransactionsToTransfond();
        expect(spy).toHaveBeenLastCalledWith(BankStates.outOfService);
    });

    test('denies Transaction if it is out of service', async () => {
        // mock banks being out of state
        jest.replaceProperty(bankCIssuerBank as any, 'bankState', BankStates.outOfService);
        jest.replaceProperty(bankCAcquirererBank as any, 'bankState', BankStates.outOfService);

        // acquirerer
        expect(mockTransaction.getStatus()).not.toBe(TransactionStatuses.denied);

        jest.spyOn(bankCAcquirererBank['network'] as any, 'transferFailedTransactionToIssuer').mockImplementation(async (mockTransaction) => newOperationResult(true, EMPTY_STRING));
        jest.spyOn(bankCAcquirererBank['network'] as any, 'transferFailedTransactionForIssuerBill').mockImplementation(async (mockTransaction) => newOperationResult(true, EMPTY_STRING));
        // try authorizing op
        await bankCAcquirererBank.authorizeOutlet(mockTransaction, outlet);
        expect(mockTransaction.getStatus()).toBe(TransactionStatuses.denied);

        mockTransaction.setStatus(TransactionStatuses.processing);

        // issuer
        spy = jest.spyOn(console, 'log');

        expect(mockTransaction.getStatus()).not.toBe(TransactionStatuses.denied);
        // try authorizing op
        await bankCIssuerBank.authorizeTransaction(mockTransaction);

        expect(mockTransaction.getStatus()).toBe(TransactionStatuses.denied);
    });

    test('is not created by Bank Factory if it can\'t register to Transfond', async () => {
        // mock transfond register bank op failure
        jest.spyOn(transfond as any, 'registerBank').mockImplementation(() => newOperationResult(false, EMPTY_STRING));

        // try to add bank to transfond when creating it
        await expect(bankFactory.createBank(BANK_ISSUER, bankBIssuerInfo)).rejects.toThrow(ERR_BANK_REGISTER_TO_TRANSFOND_FAILURE);
    });
});

afterEach(() => {
    jest.restoreAllMocks();
});