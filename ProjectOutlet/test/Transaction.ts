import { Transaction } from '../bzl/Transaction';
import { Wallet } from '../bzl/Wallet';
import { TransactionStatus, RollbackReason } from '../config/enums';
import { WalletHolder } from '../config/types';
import { WalletMessages } from '../config/messages';

const AMOUNT_BALANCE_PASS = 300;
const AMOUNT_BALANCE_TEST = 1000;

let transaction: Transaction;
let walletTo: Wallet;
let walletFrom: Wallet;
let walletFromHolder: WalletHolder;
let walletToHolder: WalletHolder;

jest.mock('../bzl/Wallet', () => {
  return {
    Wallet: jest.fn().mockImplementation(() => ({
      holder: { holderID: '11', holderName: 'Test User' },
      balance: AMOUNT_BALANCE_TEST,
      credit: jest.fn(),
      debit: jest.fn(),
      query: jest.fn().mockReturnValue(new Map([['coin', AMOUNT_BALANCE_TEST]])),
      printUpdatedWallets: jest.fn().mockImplementation(() => {}),
    })),
  };
});

beforeEach(() => {
  const amountWalletFrom = new Map([['coin', AMOUNT_BALANCE_PASS]]);
  walletFromHolder = { holderID: 'C1', holderName: 'Client1' };
  walletFrom = new Wallet(walletFromHolder, amountWalletFrom);

  const amountWalletTo = new Map([['coin', AMOUNT_BALANCE_PASS]]);
  walletToHolder = { holderID: 'C2', holderName: 'Client2' };
  walletTo = new Wallet(walletToHolder, amountWalletTo);

  transaction = new Transaction(walletTo, walletFrom, 100);
});

describe('should proccess the payment of an order', () => {
  it('should proccess the payment successfully', () => {
    const mockCredit = jest.spyOn(walletTo, 'credit');
    const mockDebit = jest.spyOn(walletFrom, 'debit');

    return transaction.process(walletTo, walletFrom).then(() => {
      expect(transaction['status']).toBe(TransactionStatus.approved);
      expect(mockDebit).toHaveBeenCalledWith(100);
      expect(mockCredit).toHaveBeenCalledWith(100);
    });
  });

  it('should throw error if amount is less or equal to 0', () => {
    transaction.amount = 0;
    const mockRollback = jest.spyOn(transaction, 'rollback');

    return transaction.process(walletTo, walletFrom).catch((error) => {
      expect(error.message).toBe(WalletMessages.invalidAmount);
      expect(transaction['status']).toBe(TransactionStatus.failed);
      expect(mockRollback).toHaveBeenCalledWith(
        RollbackReason.transactionFailed
      );
    });
  });

  it('should throw error if walletFrom has insufficient balance', () => {
    transaction.amount = 500;
    const mockRollback = jest.spyOn(transaction, 'rollback');

    return transaction.process(walletTo, walletFrom).catch((error) => {
      expect(error.message).toBe(WalletMessages.debitMoreThanBalance);
      expect(transaction['status']).toBe(TransactionStatus.failed);
      expect(mockRollback).toHaveBeenCalledWith(
        RollbackReason.transactionFailed
      );
    });
  });
});

describe('should rollback a transaction', () => {
  it('should set the state to canceled when client ttl expires', () => {
    transaction['status'] = TransactionStatus.processing;

    transaction.rollback(RollbackReason.clientExpired);
    expect(transaction.getStatus()).toBe(TransactionStatus.canceled);
  });

  it('should set the state to expired when transaction ttl expires', () => {
    transaction['status'] = TransactionStatus.processing;

    transaction.rollback(RollbackReason.transactionExpired);
    expect(transaction.getStatus()).toBe(TransactionStatus.expired);
  });

  it('should set the state to canceled when order ttl expires', () => {
    transaction.rollback(RollbackReason.orderExpired);
    expect(transaction.getStatus()).toBe(TransactionStatus.canceled);
  });

  it('should set the state to failed when transaction fails', () => {
    transaction.rollback(RollbackReason.transactionFailed);
    expect(transaction.getStatus()).toBe(TransactionStatus.failed);
  });
});
