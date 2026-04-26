import { PaymentSystem } from '../bzl/PaymentSystem';
import {
  TransactionStatus,
  PaymentType,
  RollbackReason,
} from '../config/enums';
import { Order } from '../bzl/Order';
import { Transaction } from '../bzl/Transaction';
import { Wallet } from '../bzl/Wallet';
import { WalletHolder } from '../config/types';
import { PaymentSystemMessages, TransactionMessages, WalletMessages } from '../config/messages';
import { OutletWallet } from '../config/outletWallet';
import { DEFAULT_TTL, TRANSACTION_CREATION_TIME, TRANSACTION_PROCESS_TIME } from '../config/config';

const AMOUNT_BALANCE_PASS = 100;

let paymentSystem: PaymentSystem;
let ClientHolder: WalletHolder;
let ClientWallet: Wallet;
let transaction: Transaction;
let order: Order;

jest.mock('../bzl/Transaction', () => {
  return {
    Transaction: jest.fn().mockImplementation(() => ({
      walletTo: OutletWallet || ClientWallet,
      walletFrom: OutletWallet || ClientWallet,
      amount: 100,
      status: TransactionStatus.pending,
      status1: TransactionStatus.approved,
      getTransactionID: jest.fn(),
      process: jest.fn(),
      setStatus: jest.fn(),
      getStatus: jest.fn(),
      rollback: jest.fn(),
      printTransaction: jest.fn(),
    })),
  };
});

jest.mock('../bzl/Order', () => {
  return {
    Order: jest.fn().mockImplementation(() => ({
      amount: 100,
      getCustomerID: jest.fn().mockReturnValue('C1'),
    })),
  };
});

beforeEach(() => {
  jest.clearAllMocks();

  ClientHolder = { holderID: 'C1', holderName: 'Client 1' };
  ClientWallet = new Wallet(
    ClientHolder,
    new Map([['coin', AMOUNT_BALANCE_PASS]])
  );

  transaction = new Transaction(
    OutletWallet,
    ClientWallet,
    AMOUNT_BALANCE_PASS
  );
  paymentSystem = new PaymentSystem();

  order = new Order('C1');
});

afterEach(() => {
  jest.useRealTimers();
});

describe('should create a new wallet', () => {
  it('should create a new wallet for the specified holder', () => {
    paymentSystem['createWallet']({ holderID: 'C1', holderName: 'John' });
    const wallet = paymentSystem.getWallet('C1');
    expect(wallet).toBeDefined();
  });

  it('should throw error if the holder already has a wallet.', () => {
    paymentSystem.createWallet(ClientHolder);
    expect(() => paymentSystem.createWallet(ClientHolder)).toThrow(
      PaymentSystemMessages.holderExists
    );
  });
});

describe('should delete a wallet', () => {
  it('should delete the wallet of the specified holder', () => {
    paymentSystem.createWallet(ClientHolder);

    paymentSystem['deleteWallet'](ClientHolder.holderID);
    expect(() => paymentSystem.getWallet(ClientHolder.holderID)).toThrow(
      PaymentSystemMessages.noWallet
    );
  });

  it("should throw error if the holder doesn't have a wallet", () => {
    paymentSystem.createWallet(ClientHolder);

    expect(() => paymentSystem['deleteWallet'](' ')).toThrow(
      PaymentSystemMessages.noWallet
    );
  });

  it('should throw error if there are no wallets in payment system', () => {
    paymentSystem['wallets'] = [];
    expect(paymentSystem['wallets'].length).toBe(0);
    expect(() => paymentSystem['deleteWallet'](' ')).toThrow(
      PaymentSystemMessages.emptySystem
    );
  });
});

describe('should retrieve a specific wallet', () => {
  it('should return the wallet of the holder', () => {
    const wHolder = { holderID: 'H1', holderName: 'Holder' };
    const newWallet = paymentSystem.createWallet(wHolder);

    expect(paymentSystem.getWallet('H1')).toBe(newWallet);
  });

  it("should throw error if holder doesn't have a wallet", () => {
    expect(() => paymentSystem.getWallet('')).toThrow(
      PaymentSystemMessages.noWallet
    );
  });
});

describe('should retrieve a specific transaction', () => {
  it('should return the specified transaction', () => {
    paymentSystem.transactions.push(transaction);
    expect(paymentSystem.getTransaction(transaction.getTransactionID())).toBe(
      transaction
    );
  });

  it("should throw error if the transaction doesn't exist", () => {
    paymentSystem.transactions = [];
    expect(() =>
      paymentSystem.getTransaction(transaction.getTransactionID())
    ).toThrow(PaymentSystemMessages.noTransaction);
  });
});

describe('should create a transaction for a specific order', () => {
  it('should create a new transaction for the specified order', () => {
    paymentSystem.createWallet(ClientHolder);
    return paymentSystem
      .createTransaction(order, PaymentType.placePayment)
      .then((result) => {
        expect(paymentSystem.transactions.pop()).toBe(result);
        expect(result['status']).toBe(TransactionStatus.pending);
        expect(transaction.walletTo.holder.holderName).toBe('Outlet');
        expect(transaction.walletFrom.holder.holderName).toBe('Outlet');
      });
  });

  it('should create a new transaction for refund', () => {
    paymentSystem.createWallet(ClientHolder);

    return paymentSystem
      .createTransaction(order, PaymentType.returnPayment)
      .then((result) => {
        expect(paymentSystem.transactions).toContain(result);
        expect(result['status']).toBe(TransactionStatus.pending);
        expect(transaction.walletTo.holder.holderName).toBe('Outlet');
        expect(transaction.walletFrom.holder.holderName).toBe('Outlet');
      });
  });

  it('should rollback the transaction if it expires', async () => {
    jest.useFakeTimers();
    paymentSystem.createWallet(ClientHolder);

    const transactionPromise = paymentSystem.createTransaction(order, PaymentType.placePayment);

    // run the timer for Util.wait
    await jest.advanceTimersByTimeAsync(TRANSACTION_CREATION_TIME);

    const newTransaction = await transactionPromise;

    const mockRollback = jest.spyOn(newTransaction, 'rollback');
    const mockSetStatus = jest.spyOn(newTransaction, 'setStatus');

    // run the timer for setTimeout
    await jest.advanceTimersByTimeAsync(DEFAULT_TTL.transaction);

    expect(mockRollback).toHaveBeenCalledWith(RollbackReason.transactionExpired);

    jest.useRealTimers();
    mockRollback.mockRestore();
    mockSetStatus.mockRestore();
  });


  it('should reject if no wallet matches customer ID', () => {
    return paymentSystem
      .createTransaction(order, PaymentType.placePayment)
      .catch((error) => {
        expect(error.message).toBe(PaymentSystemMessages.noWallet);
      });
  });
});

describe('should pay for a specific transaction', () => {
  it('should resolve for normal payment when transaction is processed successfully', async () => {
    jest.useFakeTimers();
    const transactionID = 'T1';

    jest.spyOn(transaction, 'getTransactionID').mockReturnValue(transactionID);
    jest.spyOn(transaction, 'getStatus').mockReturnValue(TransactionStatus.pending);
    const mockProcess = jest.spyOn(transaction, 'process')
      .mockResolvedValue(TransactionMessages.process);
    
    paymentSystem.transactions = [transaction];
    const payPromise = paymentSystem.pay(ClientWallet, transactionID, PaymentType.placePayment);
    await jest.advanceTimersByTimeAsync(TRANSACTION_PROCESS_TIME);
    await expect(payPromise).resolves.toBe(TransactionMessages.process);
    expect(mockProcess).toHaveBeenCalledWith(OutletWallet, ClientWallet);
  });

  it('should resolve for refund when transaction is processed successfully', async () => {
    jest.useFakeTimers();
    const transactionID = 'T1';
    
    jest.spyOn(transaction, 'getTransactionID').mockReturnValue(transactionID);
    jest.spyOn(transaction, 'getStatus').mockReturnValue(TransactionStatus.pending);
    const mockProcess = jest.spyOn(transaction, 'process')
      .mockResolvedValue(TransactionMessages.process);
    
    paymentSystem.transactions = [transaction];
    const payPromise = paymentSystem.pay(ClientWallet, transactionID, PaymentType.returnPayment);
    
    await jest.advanceTimersByTimeAsync(TRANSACTION_PROCESS_TIME);

    await expect(payPromise).resolves.toBe(TransactionMessages.process);
    expect(mockProcess).toHaveBeenCalledWith(ClientWallet, OutletWallet);
  });

  it('should reject when initial transaction is not found', () => {
    return paymentSystem
      .pay(ClientWallet, ' ', PaymentType.returnPayment)
      .catch((error) => {
        expect(error.message).toBe(PaymentSystemMessages.noTransaction);
      });
  });

  it('should reject when transaction process fails', async () => {
    const transactionID = 'T1';
    const mockError = new Error(WalletMessages.debitMoreThanBalance);

    jest.spyOn(transaction, 'getTransactionID').mockReturnValue(transactionID);
    jest.spyOn(transaction, 'getStatus').mockReturnValue(TransactionStatus.pending);
    jest.spyOn(transaction, 'process').mockRejectedValue(mockError);
    
    paymentSystem.transactions = [transaction];
    const payPromise = paymentSystem.pay(ClientWallet, transactionID, PaymentType.placePayment);

    await expect(payPromise).rejects.toThrow(WalletMessages.debitMoreThanBalance);
    await expect(payPromise).rejects.toStrictEqual(mockError);
  });

  it('should throw error when transaction is expired', async () => {
    const transactionID = 'T1';
    jest.spyOn(transaction, 'getTransactionID').mockReturnValue(transactionID);
    jest.spyOn(transaction, 'getStatus').mockReturnValue(TransactionStatus.expired);
    
    paymentSystem.transactions = [transaction];
    const payPromise = paymentSystem.pay(ClientWallet, transactionID, PaymentType.placePayment);

    await expect(payPromise).rejects.toThrow(TransactionMessages.expired);
    await expect(payPromise).rejects.toStrictEqual(new Error(TransactionMessages.expired));
  });
});