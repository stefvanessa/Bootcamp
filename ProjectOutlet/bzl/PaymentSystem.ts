import { Transaction } from './Transaction';
import { Wallet } from './Wallet';
import { PaymentSystemStatus, TransactionStatus, PaymentType, RollbackReason } from '../config/enums';
import { WalletHolder } from '../config/types';
import {
  DEFAULT_CUSTOMER_WALLET_AMOUNT,
  DEFAULT_WALLET_CURRENCY,
  DEFAULT_TTL,
  TRANSACTION_CREATION_TIME,
  TRANSACTION_PROCESS_TIME,
} from '../config/config';
import { PaymentSystemMessages, TransactionMessages } from '../config/messages';
import { Order } from './Order';
import { OutletWallet } from '../config/outletWallet';
import { Util } from './util';
import chalk from 'chalk';
import { PaymentStatisticsTemplate } from '../config/interfaces';
/**
 * Manages wallets, transactions and payment related operations.
 */
export class PaymentSystem {
  status: PaymentSystemStatus;
  transactions: Transaction[];
  private wallets: Wallet[];

  private totalTransactions: number;
  private totalCoins: number;
  private failedTransactions: number;
  private transactionsInProgress: number;
  private completedClientTransactions: number;
  private completedRefunds: number;

  constructor(status?: PaymentSystemStatus) {
    this.transactions = [];
    if (status) {
      this.status = status;
    } else {
      this.status = PaymentSystemStatus.idle;
    }
    this.wallets = [OutletWallet];

    this.totalTransactions = 0;
    this.totalCoins = 0;
    this.failedTransactions = 0;
    this.transactionsInProgress = 0;
    this.completedClientTransactions = 0;
    this.completedRefunds = 0;
  }

  /**
   * Method used to create a new (empty) wallet for a specific person
   * @param newHolder The ID of the wallet's holder
   */
  createWallet(newHolder: WalletHolder): Wallet {
    const existingHolder = this.wallets.find(
      (wallet) => wallet.holder.holderID === newHolder.holderID // checks if there exists a wallet already
    );
    if (!existingHolder) {
      const defaultAmount = new Map([[DEFAULT_WALLET_CURRENCY, DEFAULT_CUSTOMER_WALLET_AMOUNT]]);
      const wallet = new Wallet({ holderID: newHolder.holderID, holderName: newHolder.holderName }, defaultAmount);
      this.wallets.push(wallet);
      return wallet;
    } else throw new Error(PaymentSystemMessages.holderExists);
  }

  /**
   * Method used to create a new transaction for a specific order
   * @param order The ID of the wallet's holder
   * @param paymentType The type of payment to be done with the new transaction
   * @returns Promise that resolves to a Transaction
   */
  createTransaction(order: Order, paymentType: PaymentType): Promise<Transaction> {
    return new Promise((resolve, reject) => {
      try {
        const { amount } = order;
        let walletFrom: Wallet;
        let walletTo: Wallet;
        // for normal payments, transaction happens from customer to Outlet
        if (paymentType === PaymentType.placePayment) {
          const clientWallet = this.wallets.find((wallet) => wallet.holder.holderID === order.getCustomerID());

          if (clientWallet) {
            walletFrom = clientWallet; // assigns walletFrom to customer
          } else throw new Error(PaymentSystemMessages.noWallet);

          walletTo = OutletWallet; // assigns walletTo to Outlet
        } else {
          // for refunds, transaction happens from Outlet to customer
          const clientWallet = this.wallets.find((wallet) => wallet.holder.holderID === order.getCustomerID());

          if (clientWallet) {
            walletTo = clientWallet; // assigns walletTo to customer
          } else throw new Error(PaymentSystemMessages.noWallet);

          walletFrom = OutletWallet; // assigns walletFrom to Outlet
        }

        Util.wait(TRANSACTION_CREATION_TIME).then(() => {
          const transaction = new Transaction(walletTo, walletFrom, amount);
          this.totalTransactions += 1;
          this.transactionsInProgress += 1;
          console.log(`Transaction for ${chalk.bold(transaction.walletFrom.holder.holderName)} is being created...`);

          this.transactions.push(transaction);
          transaction.printTransaction();

          setTimeout(() => {
            // when a transaction expires, if it is not done, the state becomes expired
            if (
              transaction.getStatus() !== TransactionStatus.approved &&
              transaction.getStatus() !== TransactionStatus.failed
            ) {
              transaction.rollback(RollbackReason.transactionExpired);
              this.failedTransactions += 1;
              this.transactionsInProgress -= 1;
            }
          }, DEFAULT_TTL.transaction);
          resolve(transaction);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Method used to return a specific transaction
   * @param transaction The ID of the desired transaction
   * @returns The transaction matching the given ID
   */
  getTransaction(transactionID: string): Transaction {
    const transaction = this.transactions.find(
      (currentTransaction) => currentTransaction.getTransactionID() === transactionID
    );
    if (transaction) {
      return transaction;
    } else {
      throw new Error(PaymentSystemMessages.noTransaction);
    }
  }

  /**
   * Method used to return a specific wallet
   * @param holderID The ID of the wallet's holder
   * @returns The specified holder's wallet
   */
  getWallet(holderID: string): Wallet {
    const wallet = this.wallets.find((currentWallet) => currentWallet.holder.holderID === holderID);
    if (wallet) {
      return wallet;
    } else throw new Error(PaymentSystemMessages.noWallet);
  }

  /**
   * Method used to delete a specific wallet
   * @param holderID The ID of the wallet's holder
   */
  private deleteWallet(holderID: string): void {
    const indexOfWalletToDelete = this.wallets.findIndex((wallet) => wallet.holder.holderID === holderID);
    if (this.wallets.length === 0) {
      throw new Error(PaymentSystemMessages.emptySystem);
    } else if (indexOfWalletToDelete === -1) {
      throw new Error(PaymentSystemMessages.noWallet);
    } else {
      this.wallets.splice(indexOfWalletToDelete, 1);
    }
  }

  /**
   * Method used to handle a payment
   * @param walletFrom Wallet that sends the money
   * @param walletTo Wallet that receives the money
   * @returns A promise that resolves to a confirmation message
   */
  pay(walletFrom: Wallet, transactionID: string, paymentType: PaymentType): Promise<string> {
    this.status = PaymentSystemStatus.working;
    return new Promise((resolve, reject) => {
      // looks for the transaction created earlier
      const initialTransaction = this.transactions.find(
        (transaction) => transaction.getTransactionID() === transactionID
      );
      if (initialTransaction !== undefined) {
        try {
          Util.wait(TRANSACTION_PROCESS_TIME).then(() => {
            this.status = PaymentSystemStatus.working;
            if (initialTransaction.getStatus() === TransactionStatus.pending) {
              let processPromise;
              // client payments
              if (paymentType === PaymentType.placePayment) {
                console.log(
                  `Transaction for ${chalk.bold(initialTransaction.walletFrom.holder.holderName)} is being processed...`
                );
                processPromise = initialTransaction.process(OutletWallet, walletFrom);
                // refunds
              } else {
                console.log(
                  `Refund for ${chalk.bold(initialTransaction.walletTo.holder.holderName)} is being processed...`
                );
                processPromise = initialTransaction.process(walletFrom, OutletWallet);
              }

              return processPromise
                .then((result) => {
                  if (paymentType === PaymentType.placePayment) {
                    this.totalCoins += initialTransaction.amount;
                    this.completedClientTransactions += 1;
                  } else {
                    this.totalCoins -= initialTransaction.amount;
                    this.completedRefunds += 1;
                  }
                  this.transactionsInProgress -= 1;
                  resolve(result);
                })
                .catch((error) => {
                  this.failedTransactions += 1;
                  this.transactionsInProgress -= 1;
                  reject(error);
                });
            } else if (initialTransaction.getStatus() === TransactionStatus.expired) {
              reject(new Error(TransactionMessages.expired));
            }
          });
          this.status = PaymentSystemStatus.idle;
        } catch (error) {
          reject(error);
        }
      } else reject(new Error(TransactionMessages.noTransaction));
    });
  }

  /**
   * Method used to rollback a specific transaction
   * @param customerID The ID of the customer who's order is being rolled back
   * @param rollbackReason The reason of the rollback
   * @returns A confirmation message
   */
  rollbackTransaction(customerID: string, rollbackReason: RollbackReason): string {
    const transactionToBeRolledback = this.transactions.find((transaction) => transaction.walletFrom.holder.holderID === customerID);
    this.transactionsInProgress -= 1;
    this.failedTransactions += 1;
    if (transactionToBeRolledback) {
      transactionToBeRolledback.rollback(rollbackReason);
      return TransactionMessages.rollback;
    } else throw new Error(TransactionMessages.noTransaction);
  }

  /**
   * Method used to monitoring payment activity
   */
  monitorStatistics(): PaymentStatisticsTemplate {
    return {
      totalTransactions: this.totalTransactions,
      failedTransactions: this.failedTransactions,
      completedClientTransactions: this.completedClientTransactions,
      completedRefunds: this.completedRefunds,
      transactionsInProgress: this.transactionsInProgress,
      totalCoins: this.totalCoins,
    };
  }
}
