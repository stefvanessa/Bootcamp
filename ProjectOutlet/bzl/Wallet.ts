import { v4 as uuidv4 } from 'uuid';
import { WalletHolder } from '../config/types';
import { PaymentSystemMessages, WalletMessages } from '../config/messages';
import { MIN_WALLET_ACTION, WalletValidationResults } from '../config/config';
import { WalletAction } from '../config/enums';
import { ValidationResultInterface } from '../config/interfaces';
import chalk from 'chalk';

/**
 * Represents a wallet for managing coins for a specific user
 */
export class Wallet {
  holder: WalletHolder;
  private walletID: string = uuidv4();
  private amount: Map<string, number>;

  constructor(holder: WalletHolder, amount: Map<string, number>) {
    this.walletID = uuidv4();
    this.holder = holder;
    this.amount = amount;
  }

  /**
   * Method used to credit a specific amount to the wallet
   * @param amount The amount to be credited
   * @returns Confirmation message along with the updated balance
   */
  credit(creditAmount: number): string {
    this.walletActions(creditAmount, WalletAction.credit);
    return WalletMessages.updateAmount + this.amount.values().next().value;
  }

  /**
   * Method used to debit a specific amount from the wallet
   * @param debitAmount The amount to be debited
   * @returns Confirmation message along with the updated balance
   */
  debit(debitAmount: number): string {
    this.walletActions(debitAmount, WalletAction.debit);
    return WalletMessages.updateAmount + this.amount.values().next().value;
  }

  /**
   * Method used to display the current balance of the wallet
   * @returns A map of coins and the total value
   */
  query(): Map<string, number> {
    return this.amount;
  }

  /**
   * Method used to delete the current wallet
   */
  delete(): string {
    return WalletMessages.delete;
  }

  /**
   * Method used to retrieve the ID of a wallet
   * @returns The ID of the wallet
   */
  getWalletID(): string {
    return this.walletID;
  }

  /**
   * Helper function for credit and debit methods
   * @param amountToChange The amount to be credited/debited
   * @param walletAction Flag to check if method should add/substract the amountToBeChanged to/from currentAmount
   */
  private walletActions(
    amountToChange: number,
    walletAction: WalletAction
  ): void {
    const currentAmount = this.amount.values().next().value; // current balance in wallet
    const currentCoin = this.amount.keys().next().value;  // current currency in wallet

    const validationResult = this.validateAmount(amountToChange, walletAction);
    let updatedAmount;
    if (currentAmount !== undefined && currentCoin) {
      if (validationResult === WalletValidationResults.valid) {
        // if wallet action is debit, substracts the amount from wallet
        if (walletAction === WalletAction.debit) {
          updatedAmount = currentAmount - amountToChange;
        } // if wallet action is credit, adds the amount to wallet 
        else {
          updatedAmount = currentAmount + amountToChange;
        }
        // updates the wallet with the new balance 
        this.amount.set(currentCoin, updatedAmount);
      } else {
        console.log(chalk.red.bold(`${this.holder.holderName}: ${PaymentSystemMessages.paymentFailed}`));
        console.log(chalk.red.bold(`Reason: ${validationResult.reason}`));
        throw new Error(validationResult.reason);
      }
    } else throw new Error(WalletMessages.invalidWallet);
  }

  /**
   * Validator method for checking if the parameters in credit() and debit() are as exected
   * @param amountToChange The amount to be credited/debited
   * @param isDebit Flag to check if extra validation is needed (in case of debit method)
   *
   * @returns An object containing true if amount is valid
   * OR
   * @returns An object containing false and the reason validation failed
   */
  private validateAmount(
    amountToChange: number,
    walletAction: WalletAction
  ): ValidationResultInterface {
    const currentAmount = this.amount.values().next().value;
    if (amountToChange < MIN_WALLET_ACTION) { // minimum action for wallet is 5
      return WalletValidationResults.invalidAmount;
    } else if (currentAmount !== undefined && walletAction === WalletAction.debit) {
      // checks if there is sufficient balance
      if (amountToChange > currentAmount) {
        return WalletValidationResults.insufficientBalance;
      } else return WalletValidationResults.valid;
    } else return WalletValidationResults.valid;
  }

  printWallet(): void {
    console.group(chalk.bold('Wallet details:'));
    console.log(`Holder: ${chalk.yellow.bold(this.holder.holderName)}`);
    console.log(`Current balance: ${chalk.yellow.bold(this.amount.values().next().value)}\n`);
    console.groupEnd();
  }
}
