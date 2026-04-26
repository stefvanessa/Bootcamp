import { v4 as uuidv4 } from 'uuid';
import { TransactionStatus, RollbackReason } from '../config/enums';
import { DEFAULT_TTL } from '../config/config';
import { Wallet } from './Wallet';
import { TransactionMessages } from '../config/messages';
import chalk from 'chalk';

/**
 * Represents a transaction between 2 wallets
 */
export class Transaction {
  walletTo: Wallet;
  walletFrom: Wallet;
  amount: number;
  private status: TransactionStatus;
  private id: string = uuidv4();
  private TTL: number;

  constructor(walletTo: Wallet, walletFrom: Wallet, amount: number) {
    this.id = uuidv4();
    this.walletFrom = walletFrom;
    this.walletTo = walletTo;
    this.status = TransactionStatus.pending;
    this.amount = amount;
    this.TTL = DEFAULT_TTL.transaction;
  }

  /**
   * Method used to handle the processing of the transaction
   * @param walletTo Wallet that sends the money
   * @param walletFrom Wallet that receieves the money
   */
  process(walletTo: Wallet, walletFrom: Wallet): Promise<string> {
    return new Promise((resolve, reject) => {
      try {
        this.setStatus(TransactionStatus.processing);

        walletFrom.debit(this.amount);
        walletTo.credit(this.amount);
        this.setStatus(TransactionStatus.approved);

        this.printUpdatedWallets();
        resolve(TransactionMessages.process);
      } catch (error) {
        this.rollback(RollbackReason.transactionFailed);
        reject(error);
      }
    });
  }

  /**
   * Method used to send the money back if transaction wasn't completed already
   * @param reason The reason of the rollback
   */
  rollback(reason: RollbackReason): string {
    switch (reason) {
      case RollbackReason.clientExpired:
        this.setStatus(TransactionStatus.canceled);
        break;
      case RollbackReason.transactionExpired:
        this.setStatus(TransactionStatus.expired);
        break;
      case RollbackReason.orderExpired:
        this.setStatus(TransactionStatus.canceled);
        break;
      case RollbackReason.transactionFailed:
        this.setStatus(TransactionStatus.failed);
        break;
    }
    return TransactionMessages.rollback;
  }

  /**
   * Method used to retrieve the ID of a transaction
   * @returns The ID of the transaction
   */
  getTransactionID(): string {
    return this.id;
  }

  /**
   * Method used to retrieve the status of a transaction
   * @returns The status of the transaction
   */
  getStatus(): TransactionStatus {
    return this.status;
  }

  /**
   * Method used to modify the status of an order
   * @param state The updated state
   */
  setStatus(status: TransactionStatus): void {
    this.status = status;
  }

  /**
   * Method used to print details about a transaction
   */
  printTransaction(): void {
    console.group(chalk.bold('Transaction details:'));
    console.log(`From: ${chalk.yellow(this.walletFrom.holder.holderName)}`);
    console.log(`To: ${chalk.yellow(this.walletTo.holder.holderName)}`);
    console.log(`Amount: ${chalk.yellow(this.amount)}`);
    console.log(`Status: ${chalk.yellow(this.getStatus())}\n`);
    console.groupEnd();
  }

  /**
   * Method used to print the updated balance of wallets after a payment
   */
  private printUpdatedWallets(): void {
    console.group('Updated balance after transaction: ');
    console.log(
      `Wallet: ${chalk.yellow(this.walletFrom.holder.holderName)}: ${chalk.yellow(this.walletFrom.query().values().next().value)}`
    );
    console.log(
      `Wallet: ${chalk.yellow(this.walletTo.holder.holderName)}: ${chalk.yellow(this.walletTo.query().values().next().value)}\n`
    );
    console.groupEnd();
  }
}
