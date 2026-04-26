console.log = function () { }
import { test, expect, describe, beforeAll, afterEach, jest } from '@jest/globals';
import { BankFactory, IssuerBank } from '../src/bank';
import { BANK_ISSUER, bankAIssuerInfo, CARD_ALREADY_ISSUED, defaultCustomerInfo, defaultCardConstructorInfo, defaultCardInfo, defaultPoSInfo, EMPTY_STRING, ERR_BANK_INSUFFICIENT_FUNDS_FOR_BUFFER_FUNDS, ERR_CUSTOMER_CARD_NOT_INSTANTIATED, CARD_TYPE_PREMIUM, TRANSACTION_NORMAL, TRANSACTION_INSTANT } from '../src/const';
import { BankCustomer } from '../src/customer';
import { initializeGlobalBanksMaps } from '../src/scripts';
import { CardAccountInfo, CardConstructorInfo, TransactionConstructorInfo } from '../src/types';
import { Transaction } from '../src/transaction';
import { BankStates, CardStatuses, TransactionStatuses } from '../src/enums';
import { newOperationResult } from '../src/helpers';
import { Network } from '../src/network';
import { BANK_TRANSFOND_INITIAL_BUFFER_FUNDS, MAX_TRANSFER_CARD_TYPE_PREMIUM } from '../src/scripts/initialize/config';
import { SpiedFunction } from 'jest-mock';
import { Transfond } from '../src/transfond';

// const fs = require('fs');
let bankFactory: BankFactory;
let bankAIssuerBank: IssuerBank;

let customer: BankCustomer;
let customerTwo: BankCustomer;

const cardInfo: CardConstructorInfo = defaultCardConstructorInfo;

let spy: SpiedFunction<(message?: any, ...optionalParams: any[]) => void>;

let mockTransaction: Transaction;
let mockTransactionInfo: TransactionConstructorInfo = {
    creationDate: new Date(),
    amount: 25,
    description: '',
    note: '',
    payeeAccount: defaultCardInfo,
    targetAccount: defaultPoSInfo
};

let networkInstance: Network;

let transfond: Transfond;

beforeAll(async () => {
    initializeGlobalBanksMaps();

    bankFactory = BankFactory.getInstance();

    bankAIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankAIssuerInfo) as IssuerBank);

    customer = new BankCustomer(defaultCustomerInfo);
    customerTwo = new BankCustomer(defaultCustomerInfo);

    mockTransaction = new Transaction(mockTransactionInfo);

    networkInstance = Network.getInstance();

    transfond = Transfond.getInstance();
});

describe('Issuer Bank ', () => {
    test('creates Account and issues Card for Customer', async () => {
        // initially customer doesn't have a card
        expect(() => { customer.getCard(); }).toThrow(ERR_CUSTOMER_CARD_NOT_INSTANTIATED);

        const cardAccountInfo: CardAccountInfo = {
            customer: customer,
            cardType: CARD_TYPE_PREMIUM,
            cardInfo: cardInfo
        };
        await bankAIssuerBank.createCardAccount(cardAccountInfo);

        // card was issued to customer
        expect(customer.getCard()).not.toBe(undefined);
        expect(() => { customer.getCard(); }).not.toThrow(ERR_CUSTOMER_CARD_NOT_INSTANTIATED);

        // account was added in the local bank accounts file
        const bankABankAccounts = await bankAIssuerBank['bankJsonFileManager'].getBankAccounts();
        const customerCard = bankAIssuerBank['bankJsonFileManager'].findAccount(customer.getCard()['getHashedId'](), bankABankAccounts);

        expect(customerCard).not.toBe(undefined);
    });

    test('fails Account creation if Customer already has a Card issued', async () => {
        spy = jest.spyOn(console, 'log');
        const cardAccountInfo: CardAccountInfo = {
            customer: customer,
            cardType: CARD_TYPE_PREMIUM,
            cardInfo: cardInfo
        };

        await bankAIssuerBank.createCardAccount(cardAccountInfo);
        expect(spy).toHaveBeenCalledWith(CARD_ALREADY_ISSUED);
    });

    test('authorizes Transaction and emits Bill', async () => {
        // mock transaction to authorize
        mockTransaction.setPayeeAccount({
            id: customer.getCard()['getHashedId'](),
            number: EMPTY_STRING,
            // validTo: EMPTY_STRING,
            issueDate: EMPTY_STRING,
            pinCode: EMPTY_STRING,
            holder: EMPTY_STRING,
            expireDate: EMPTY_STRING,
            issuerId: bankAIssuerBank['getHashedId'](),
            status: CardStatuses.active,
            cardType: CARD_TYPE_PREMIUM
        });

        // mock transaction checks and block funds to be OK
        jest.spyOn(bankAIssuerBank as any, 'checkIfCardAvailable').mockImplementation(() => true);
        jest.spyOn(bankAIssuerBank as any, 'checkBalanceOnCard').mockImplementation(() => newOperationResult(true, EMPTY_STRING));
        jest.spyOn(bankAIssuerBank as any, 'checkMaxTransfer').mockImplementation(() => true);
        jest.spyOn(bankAIssuerBank as any, 'blockHolderFunds').mockImplementation(() => newOperationResult(true, EMPTY_STRING));

        const bill = await bankAIssuerBank.authorizeTransaction(mockTransaction);
        expect(bill).not.toBe(undefined);
        expect(typeof bill.transaction).toBe('string');
    });

    test('blocks Account funds when successful Transaction authorization', async () => {
        // let transactionAmount = mockTransaction.getAmount();
        // // get initial account funds in file
        // const initialAccountInDataFile = await bankAIssuerBank['findAccountInBankFile'](customer.getCard()['getHashedId']());

        // expect(initialAccountInDataFile).not.toBe(undefined);
        // const initialAccountFunds = initialAccountInDataFile!.funds;

        // // mock transaction checks to be OK
        // jest.spyOn(bankAIssuerBank as any, 'checkIfCardAvailable').mockImplementation(() => true);
        // jest.spyOn(bankAIssuerBank as any, 'checkBalanceOnCard').mockImplementation(() => newOperationResult(true, EMPTY_STRING));
        // jest.spyOn(bankAIssuerBank as any, 'checkMaxTransfer').mockImplementation(() => true);

        // jest.spyOn(networkInstance, 'transferApprovedTransactionToAcquirerer').mockImplementation(async () => newOperationResult(true, EMPTY_STRING));

        // await bankAIssuerBank.authorizeTransaction(mockTransaction);

        // // account funds were updated in the local bank accounts file
        // const accountInDataFile = await bankAIssuerBank['findAccountInBankFile'](customer.getCard()['getHashedId']());

        // expect(accountInDataFile).not.toBe(undefined);
        // expect(accountInDataFile!.funds).toBe(initialAccountFunds - transactionAmount);
    });

    test('sends buffer funds to Transfond', async () => {
        const sendBufferFundsResult = await bankAIssuerBank.sendBufferFundsToTransfond(BANK_TRANSFOND_INITIAL_BUFFER_FUNDS, 50);

        // buffer funds op succeeded
        expect(sendBufferFundsResult.result).toBe(true);

        const bankAIssuerInfoInRegistrar = transfond['getBankFromRegistrar'](bankAIssuerBank['getHashedId'](), BANK_ISSUER);
        const bankABufferFundsInRegistrar = bankAIssuerInfoInRegistrar?.bufferFunds;

        // buffer funds have been updated
        expect(bankABufferFundsInRegistrar).toBe(BANK_TRANSFOND_INITIAL_BUFFER_FUNDS + 50);
    });

    test('is out of service if it can\'t send buffer funds to Transfond at EOD', async () => {
        // send funds failure because of insufficient funds
        jest.spyOn(bankAIssuerBank as any, 'checkSufficientFunds').mockImplementation(() => false);

        expect(bankAIssuerBank.getBankState()).toBe(BankStates.inService);

        let sendBufferFundsResult = await bankAIssuerBank.sendBufferFundsToTransfond(BANK_TRANSFOND_INITIAL_BUFFER_FUNDS, 50);

        expect(sendBufferFundsResult.result).toBe(false);
        expect(sendBufferFundsResult.message).toBe(ERR_BANK_INSUFFICIENT_FUNDS_FOR_BUFFER_FUNDS);
        expect(bankAIssuerBank.getBankState()).toBe(BankStates.outOfService);

        // send funds failure because of update bank data failure
        bankAIssuerBank['setBankState'](BankStates.inService);
        jest.spyOn(bankAIssuerBank as any, 'updateBankFunds').mockImplementation(async () => newOperationResult(false, EMPTY_STRING));

        expect(bankAIssuerBank.getBankState()).toBe(BankStates.inService);
        sendBufferFundsResult = await bankAIssuerBank.sendBufferFundsToTransfond(BANK_TRANSFOND_INITIAL_BUFFER_FUNDS, 50);

        expect(sendBufferFundsResult.result).toBe(false);
        expect(bankAIssuerBank.getBankState()).toBe(BankStates.outOfService);

        // send funds failure because of transfond bank update failure
        bankAIssuerBank['setBankState'](BankStates.inService);
        jest.spyOn(transfond as any, 'updateBankInfoBufferFunds').mockImplementation(async () => newOperationResult(false, EMPTY_STRING));

        sendBufferFundsResult = await bankAIssuerBank.sendBufferFundsToTransfond(BANK_TRANSFOND_INITIAL_BUFFER_FUNDS, 50);

        expect(sendBufferFundsResult.result).toBe(false)
        expect(bankAIssuerBank.getBankState()).toBe(BankStates.outOfService);
    });

    test('sets Transaction to type instant if Acquirerer and Issuer are the same', async () => {
        expect(mockTransaction.getType()).toBe(TRANSACTION_NORMAL);

        // mock transaction checks to be OK
        jest.spyOn(bankAIssuerBank as any, 'checkIfCardAvailable').mockImplementation(() => true);
        jest.spyOn(bankAIssuerBank as any, 'checkBalanceOnCard').mockImplementation(() => newOperationResult(true, EMPTY_STRING));
        jest.spyOn(bankAIssuerBank as any, 'checkMaxTransfer').mockImplementation(() => true);

        // mock hashed pos and card ids on transaction to be the same
        jest.spyOn(bankAIssuerBank as any, 'checkSameIssuerId').mockImplementation(() => true);

        await bankAIssuerBank.authorizeTransaction(mockTransaction);

        expect(mockTransaction.getType()).toBe(TRANSACTION_INSTANT);
    });

    test('goes out of service if it can\'t add new account to the Bank DB', async () => {
        // mock add to bank file failure
        jest.spyOn(bankAIssuerBank as any, 'addAccountData').mockImplementation(() => newOperationResult(false, EMPTY_STRING));

        const cardAccountInfo: CardAccountInfo = {
            customer: customerTwo,
            cardType: CARD_TYPE_PREMIUM,
            cardInfo: cardInfo
        };
        await bankAIssuerBank.createCardAccount(cardAccountInfo);

        expect(bankAIssuerBank.getBankState()).toBe(BankStates.outOfService);
    });

    test('denies Transaction if it fails to block an Account\'s funds', async () => {
        mockTransaction.setStatus(TransactionStatuses.processing);

        // mock checks to be OK
        jest.spyOn(bankAIssuerBank as any, 'checkBankIsOperational').mockImplementation(() => { });
        jest.spyOn(bankAIssuerBank as any, 'verifyCardIdentity').mockImplementation(() => { });
        jest.spyOn(bankAIssuerBank as any, 'checkIfCardAvailable').mockImplementation(async () => { });
        jest.spyOn(bankAIssuerBank as any, 'checkBalanceOnCard').mockImplementation(async () => { });
        jest.spyOn(bankAIssuerBank as any, 'checkMaxTransfer').mockImplementation(() => { });
        jest.spyOn(bankAIssuerBank as any, 'addTransactionToAccounts').mockImplementation(async () => { });

        // mock block account funds failure
        jest.spyOn(bankAIssuerBank as any, 'decrementAccountFunds').mockImplementation(async () => newOperationResult(false, EMPTY_STRING));

        await bankAIssuerBank.authorizeTransaction(mockTransaction);

        expect(mockTransaction.getStatus()).toBe(TransactionStatuses.denied);
    });

    test('denies Transaction if Transaction amount bigger than max transfer allowed by Card Network type', async () => {
        // mock transaction to authorize
        mockTransactionInfo.amount = MAX_TRANSFER_CARD_TYPE_PREMIUM + 50;
        mockTransaction = new Transaction(mockTransactionInfo);
        mockTransaction.setPayeeAccount({
            id: customer.getCard()['getHashedId'](),
            number: EMPTY_STRING,
            // validTo: EMPTY_STRING,
            issueDate: EMPTY_STRING,
            pinCode: EMPTY_STRING,
            holder: EMPTY_STRING,
            expireDate: EMPTY_STRING,
            issuerId: bankAIssuerBank['getHashedId'](),
            status: CardStatuses.active,
            cardType: CARD_TYPE_PREMIUM
        });

        // mock transaction checks before the max transfer check
        jest.spyOn(bankAIssuerBank as any, 'checkIfCardAvailable').mockImplementation(() => true);
        jest.spyOn(bankAIssuerBank as any, 'checkBalanceOnCard').mockImplementation(() => newOperationResult(true, EMPTY_STRING));

        spy = jest.spyOn(console, 'log');

        await bankAIssuerBank.authorizeTransaction(mockTransaction);
        // expect(spy).toHaveBeenNthCalledWith(9, consoleLogRed, ERR_ISSUER_BANK_AUTHORIZATION_FAILURE + ' - ' + ERR_MAX_TRANSFER_EXCEEDED);

        const transactionStatus = mockTransaction.getStatus();
        expect(transactionStatus).toBe(TransactionStatuses.denied);
    });

    test('denies Transaction if Card on Transaction not issued by Bank', async () => {
        mockTransaction.setStatus(TransactionStatuses.processing);
        mockTransaction.setPayeeAccount({
            id: customer.getCard()['getHashedId'](),
            number: EMPTY_STRING,
            // validTo: EMPTY_STRING,
            issueDate: EMPTY_STRING,
            pinCode: EMPTY_STRING,
            holder: EMPTY_STRING,
            expireDate: EMPTY_STRING,
            issuerId: EMPTY_STRING, // invalid issuer id
            status: CardStatuses.active,
            cardType: CARD_TYPE_PREMIUM
        });

        // try to auth transaction
        await bankAIssuerBank.authorizeTransaction(mockTransaction);

        expect(mockTransaction.getStatus()).toBe(TransactionStatuses.denied);
    });

    test('denies Transaction if Card not available', async () => {
        mockTransaction.setStatus(TransactionStatuses.processing);
        mockTransaction.setPayeeAccount({
            id: customer.getCard()['getHashedId'](),
            number: EMPTY_STRING,
            // validTo: EMPTY_STRING,
            issueDate: EMPTY_STRING,
            pinCode: EMPTY_STRING,
            holder: EMPTY_STRING,
            expireDate: EMPTY_STRING,
            issuerId: bankAIssuerBank['getHashedId'](),
            status: CardStatuses.active,
            cardType: CARD_TYPE_PREMIUM
        });

        // mock check card availability failure
        jest.spyOn(bankAIssuerBank as any, 'checkIfCardAvailable').mockImplementation(async () => newOperationResult(false, EMPTY_STRING));

        // try to auth transaction
        await bankAIssuerBank.authorizeTransaction(mockTransaction);

        expect(mockTransaction.getStatus()).toBe(TransactionStatuses.denied);
    });

    test('denies Transaction if Card has insufficient funds for Transaction', async () => {
        mockTransaction.setStatus(TransactionStatuses.processing);
        mockTransaction.setPayeeAccount({
            id: customer.getCard()['getHashedId'](),
            number: EMPTY_STRING,
            // validTo: EMPTY_STRING,
            issueDate: EMPTY_STRING,
            pinCode: EMPTY_STRING,
            holder: EMPTY_STRING,
            expireDate: EMPTY_STRING,
            issuerId: bankAIssuerBank['getHashedId'](),
            status: CardStatuses.active,
            cardType: CARD_TYPE_PREMIUM
        });
        jest.spyOn(bankAIssuerBank as any, 'checkIfCardAvailable').mockImplementation(async () => newOperationResult(true, EMPTY_STRING));

        // mock insufficient funds
        jest.spyOn(bankAIssuerBank as any, 'checkBalanceOnCard').mockImplementation(async () => newOperationResult(false, EMPTY_STRING));

        // try to auth transaction
        await bankAIssuerBank.authorizeTransaction(mockTransaction);

        expect(mockTransaction.getStatus()).toBe(TransactionStatuses.denied);
    });
});

afterEach(() => {
    jest.restoreAllMocks();
    bankAIssuerBank['setBankState'](BankStates.inService);
});

// afterEach(async () =>
//     // console.log(bankFilePath)
//     await fs.unlink(bankFilePath)
// );