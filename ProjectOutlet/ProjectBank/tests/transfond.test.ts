console.log = function () { }
import { test, expect, describe, beforeAll, jest } from '@jest/globals';
import { Transfond } from '../src/transfond';
import { ApprovedTransaction, TransfondBankRegistrar } from '../src/types';
import { AcquirererBank, BankFactory, IssuerBank } from '../src/bank';
import { BANK_ACQUIRERER, BANK_ISSUER, bankAIssuerInfo, EMPTY_STRING, sampleApprovedTransaction } from '../src/const';
import { newOperationResult } from '../src/helpers';
import { initializeGlobalBanksMaps } from '../src/scripts';
import { BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD, BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD } from '../src/scripts/initialize/config';

let transfond: Transfond;
let transfondIssuerRegistrar: TransfondBankRegistrar | undefined;
let transfondAcquirererRegistrar: TransfondBankRegistrar | undefined;

let bankFactory: BankFactory;
let bankAIssuerBank: IssuerBank;
let bankAAcquirererBank: AcquirererBank;

let spy;

beforeAll(() => {
    initializeGlobalBanksMaps();

    transfond = Transfond.getInstance();
    transfondIssuerRegistrar = transfond['getIssuerRegistrar']();
    transfondAcquirererRegistrar = transfond['getAcquirererRegistrar']();

    bankFactory = BankFactory.getInstance();
});

describe('Transfond ', () => {
    test('registers a Bank by adding it to the registrar', async () => {
        // skip add to transfond when creating banks to test it here, because bank can't register twice
        jest.spyOn(transfond, 'registerBank').mockImplementationOnce(() => newOperationResult(true, EMPTY_STRING));

        // create banks with the skipped register to transfond step
        bankAIssuerBank = (await bankFactory.createBank(BANK_ISSUER, bankAIssuerInfo) as IssuerBank);

        // skip add to transfond when creating banks to test it here, because bank can't register twice
        jest.spyOn(transfond, 'registerBank').mockImplementationOnce(() => newOperationResult(true, EMPTY_STRING));
        bankAAcquirererBank = (await bankFactory.createBank(BANK_ACQUIRERER, bankAIssuerInfo) as AcquirererBank);

        // check that registrars are initially empty
        expect(transfondIssuerRegistrar).not.toBe(undefined);
        expect(transfondAcquirererRegistrar).not.toBe(undefined);

        expect(transfondIssuerRegistrar!.size).toBe(0);
        expect(transfondAcquirererRegistrar!.size).toBe(0);

        // register an issuer and an acquirerer and check they have been added to registrar
        const registerIssuerBankResult = transfond.registerBank(bankAIssuerBank);

        expect(registerIssuerBankResult.result).toBe(true);
        expect(transfondIssuerRegistrar!.size).toBe(1);

        const registerAcquirererBankResult = transfond.registerBank(bankAAcquirererBank);

        expect(registerAcquirererBankResult.result).toBe(true);
        expect(transfondAcquirererRegistrar!.size).toBe(1);
    });

    test('transfers funds between Banks', async () => {
        // set issuer and acquirerer bank initial buffer funds to be a bigger number than transaction amount to ensure transfer funds works
        transfond.updateBankInfoBufferFunds(bankAIssuerBank['getHashedId'](), 1000000, BANK_ISSUER);
        transfond.updateBankInfoBufferFunds(bankAAcquirererBank['getHashedId'](), 1000000, BANK_ACQUIRERER);

        // check initial buffer funds of issuer bank in the registrar
        const initialbankAIssuerInfo = transfond['getBankFromRegistrar'](bankAIssuerBank['getHashedId'](), BANK_ISSUER);
        const initialbankAIssuerBufferFunds = initialbankAIssuerInfo?.bufferFunds;
        // check initial buffer funds of acquirerer bank in the registrar
        const initialbankAAcquirererBankInfo = transfond['getBankFromRegistrar'](bankAAcquirererBank['getHashedId'](), BANK_ACQUIRERER);
        const initialBankAAcquirererBufferFunds = initialbankAAcquirererBankInfo?.bufferFunds;

        // get transaction amount
        const transactionAmount = sampleApprovedTransaction.amount;

        // mock approved transaction in Acquirerer & Issuer registrars
        const mockGroupedMap: Map<string, ApprovedTransaction[]> = new Map<string, ApprovedTransaction[]>();
        sampleApprovedTransaction.issuerId = bankAIssuerBank['getHashedId']();
        sampleApprovedTransaction.acquirererId = bankAAcquirererBank['getHashedId']();

        mockGroupedMap.set(BANK_ISSUER, [sampleApprovedTransaction]);
        mockGroupedMap.set(BANK_ACQUIRERER, [sampleApprovedTransaction]);
        jest.spyOn(transfond as any, 'groupBankApprovedTransactionsByType').mockImplementation(() => mockGroupedMap);

        await transfond['transferFunds']();

        // check buffer funds of issuer bank in the registrar after transferring funds
        const updatedbankAIssuerInfo = transfond['getBankFromRegistrar'](bankAIssuerBank['getHashedId'](), BANK_ISSUER);
        const updatedbankAIssuerBufferFunds = updatedbankAIssuerInfo?.bufferFunds;
        // check buffer funds of acquirerer bank in the registrar after transferring funds
        const updatedbankAAcquirererBankInfo = transfond['getBankFromRegistrar'](bankAAcquirererBank['getHashedId'](), BANK_ACQUIRERER);
        const updatedBankAAcquirererBufferFunds = updatedbankAAcquirererBankInfo?.bufferFunds;

        // check buffer funds were updated in the registrar
        expect(updatedbankAIssuerBufferFunds).toBe(initialbankAIssuerBufferFunds! - transactionAmount);
        expect(updatedBankAAcquirererBufferFunds).toBe(initialBankAAcquirererBufferFunds! + transactionAmount);
    });

    test('ensures that each Issuer Bank\'s buffer funds are above the min buffer funds threshold', async () => {
        expect(BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD).toBeGreaterThan(0);

        // set buffer funds of issuer bank to 0 to ensure that is it below the min threshold
        transfond.updateBankInfoBufferFunds(bankAIssuerBank['getHashedId'](), 0, BANK_ISSUER);

        spy = jest.spyOn(bankAIssuerBank, 'sendBufferFundsToTransfond');

        await transfond.checkIssuerBankBufferFundsMin();

        // check that issuer bank has been called to send buffer funds
        expect(spy).toHaveBeenCalledWith(0, BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD);

        // check buffer funds of issuer bank in the registrar after sending buffer funds
        const updatedbankAIssuerInfo = transfond['getBankFromRegistrar'](bankAIssuerBank['getHashedId'](), BANK_ISSUER);
        const updatedbankAIssuerBufferFunds = updatedbankAIssuerInfo?.bufferFunds;

        expect(updatedbankAIssuerBufferFunds).toBe(BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD);
    });

    test('transfers difference to Bank if it has more than max buffer funds threshold at EOD', async () => {
        // set bank buffer funds to be greater than max threshold
        transfond.updateBankInfoBufferFunds(bankAAcquirererBank['getHashedId'](), BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD * 2, BANK_ACQUIRERER);

        spy = jest.spyOn(bankAAcquirererBank, 'receiveExtraBufferFundsFromTransfond');

        await transfond['checkBankBufferFundsMax']();

        // check that bank has been called to receive extra funds
        expect(spy).toHaveBeenCalledWith(BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD * 2, BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD * 2 - BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD);
    });

    test('doesn\'t allow Bank register if already in the registrar', () => {
        // check Bank A bank is in the registrar
        const bankABankInRegistrar = transfond['getBankFromRegistrar'](bankAIssuerBank['getHashedId'](), BANK_ISSUER);

        expect(bankABankInRegistrar).not.toBe(undefined);

        spy = jest.spyOn(transfond as any, 'addToBankRegistrar');
        // try to register again and check that it doesn't work

        const registerResult = transfond.registerBank(bankAIssuerBank);

        expect(registerResult.result).toBe(false);
        expect(spy).not.toHaveBeenCalled();
    });

    test('doesn\'t transfer funds for a Transaction that is not in both the Acquirerer and Issuer transactions list', async () => {
        // check initial buffer funds of issuer bank in the registrar
        const initialbankAIssuerInfo = transfond['getBankFromRegistrar'](bankAIssuerBank['getHashedId'](), BANK_ISSUER);
        const initialbankAIssuerBufferFunds = initialbankAIssuerInfo?.bufferFunds;
        // check initial buffer funds of acquirerer bank in the registrar
        const initialbankAAcquirererBankInfo = transfond['getBankFromRegistrar'](bankAAcquirererBank['getHashedId'](), BANK_ACQUIRERER);
        const initialBankAAcquirererBufferFunds = initialbankAAcquirererBankInfo?.bufferFunds;

        // mock approved transaction only in Acquirerer registrar
        const mockGroupedMap: Map<string, ApprovedTransaction[]> = new Map<string, ApprovedTransaction[]>();
        sampleApprovedTransaction.issuerId = bankAIssuerBank['getHashedId']();
        sampleApprovedTransaction.acquirererId = bankAAcquirererBank['getHashedId']();

        mockGroupedMap.set(BANK_ISSUER, []);
        mockGroupedMap.set(BANK_ACQUIRERER, [sampleApprovedTransaction]);
        jest.spyOn(transfond as any, 'groupBankApprovedTransactionsByType').mockImplementation(() => mockGroupedMap);

        // check that transferring funds fails
        await transfond['transferFunds']();
        expect(transfond['failedTransactions'].length).toBeGreaterThan(0);

        // check buffer funds of issuer bank in the registrar after trying to transferrfunds
        const updatedbankAIssuerInfo = transfond['getBankFromRegistrar'](bankAIssuerBank['getHashedId'](), BANK_ISSUER);
        const updatedbankAIssuerBufferFunds = updatedbankAIssuerInfo?.bufferFunds;
        // check buffer funds of acquirerer bank in the registrar after trying to transfer funds
        const updatedbankAAcquirererBankInfo = transfond['getBankFromRegistrar'](bankAAcquirererBank['getHashedId'](), BANK_ACQUIRERER);
        const updatedBankAAcquirererBufferFunds = updatedbankAAcquirererBankInfo?.bufferFunds;

        // check that buffer funds were not transferred
        expect(initialbankAIssuerBufferFunds).toEqual(updatedbankAIssuerBufferFunds);
        expect(initialBankAAcquirererBufferFunds).toEqual(updatedBankAAcquirererBufferFunds);
    });
});