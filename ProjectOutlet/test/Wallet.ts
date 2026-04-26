/* eslint-disable @typescript-eslint/no-explicit-any */
import { Wallet } from '../bzl/Wallet';
import { WalletHolder } from '../config/types';
import { WalletMessages } from '../config/messages';
import { WalletAction } from '../config/enums';

const DEBIT_AMOUNT_FAIL = 800;
const AMOUNT_FAIL = -20;
const TTL = 1000;
const WALLET_AMOUNT = 300;

let wallet: Wallet;
let amount: Map<string, number>;
let holder: WalletHolder;

beforeEach(() => {
  amount = new Map([['coin', WALLET_AMOUNT]]);
  holder = { holderID: 'H1', holderName: 'Holder 1' };
  wallet = new Wallet(holder, amount);
});

describe('should add the specified amount in the wallet', () => {
  it('should callmethod that performs operations with amount and credit', () => {
    jest.useFakeTimers();
    const mockWalletAction = jest.spyOn(wallet as any, 'walletActions');
    wallet.credit(200);
    jest.advanceTimersByTime(TTL);
    expect(mockWalletAction).toHaveBeenCalledWith(200, WalletAction.credit);
  });
});

describe('should retrieve the specified amount from the wallet', () => {
  it('should call method that performs operations with amount and debit', () => {
    jest.useFakeTimers();
    const mockWalletAction = jest.spyOn(wallet as any, 'walletActions');
    wallet.debit(200);
    jest.advanceTimersByTime(TTL);
    expect(mockWalletAction).toHaveBeenCalledWith(200, WalletAction.debit);
  });
});

describe('should display the balance of the wallet', () => {
  it('should display the current balance of the wallet', () => {
    expect(wallet.query()).toBe(amount);
  });
});

describe('should return a confirmation message', () => {
  it('should return a confirmation message', () => {
    const mockDelete = jest.spyOn(wallet, 'delete');
    wallet.delete();
    expect(mockDelete).toHaveReturnedWith(WalletMessages.delete);
  });
});

describe('should perform the requested action on the specified wallet', () => {
  it('should substract the specified amount from wallet', () => {
    wallet['walletActions'](100, WalletAction.debit);
    const expected = new Map([['coin', 200]]);
    expect(wallet.query()).toEqual(expected);
  });

  it('should add the specified amount in wallet', () => {
    wallet['walletActions'](100, WalletAction.credit);
    const expected = new Map([['coin', 400]]);
    expect(wallet.query()).toEqual(expected);
  });

  it('should call validator method', () => {
    const mockValidatorMethod = jest.spyOn(wallet as any, 'validateAmount');
    wallet['walletActions'](200, WalletAction.credit);
    expect(mockValidatorMethod).toHaveBeenCalledWith(200, WalletAction.credit);
  });

  it('should throw error if product cannot be validated', () => {
    expect(() =>
      wallet['walletActions'](AMOUNT_FAIL, WalletAction.credit)
    ).toThrow(WalletMessages.invalidAmount);
  });
});

describe('should check if the amount satisfies all necessary conditions', () => {
  it('should throw error if amount is smaller than 5 (minimum wallet action', () => {
    const error = wallet['validateAmount'](
      AMOUNT_FAIL,
      WalletAction.credit
    ).reason;
    expect(error).toBe(WalletMessages.invalidAmount);
    expect(wallet['validateAmount']).toThrow();
  });

  it('should throw error if debited amount is bigger than current balance', () => {
    const error = wallet['validateAmount'](
      DEBIT_AMOUNT_FAIL,
      WalletAction.debit
    ).reason;
    expect(error).toBe(WalletMessages.debitMoreThanBalance);
    expect(wallet['validateAmount']).toThrow();
  });
});
