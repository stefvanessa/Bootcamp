import { OrderState, TransactionStatus, ValidationStatus } from './enums';
import { Entry } from '../bzl/Entry';
import { CustomerOperatorPoolStatisticsTemplate, CustomerQueueStatisticsTemplate, OrderStatisticsTemplate, PaymentStatisticsTemplate } from './interfaces';

export type OrderIteratorType = {
  productName: string;
  quantity: number;
  done: boolean;
};

export type IngredientType = {
  name: string;
  quantity: number;
};

export type ValidationType = {
  message: string;
  status: ValidationStatus;
};

/**
 * Type for a wallet holder
 */
export type WalletHolder = {
  holderID: string;
  holderName: string;
};

/**
 * Type for a wallet
 */
export type WalletType = {
  walletHolder: WalletHolder;
  balance: Map<string, number>;
};

/**
 * Type for an order
 */
export type OrderType = {
  orderID: string;
  orderNumber: number;
  customerID: string;
  amount: number;
  state: OrderState;
  entries: Entry[];
};

export type TransactionType = {
  transactionID: string;
  amount: number;
};

export type TransactionPrintType = {
  From: string,
  To: string,
  Amount: number,
  Status: TransactionStatus
};

export type ProductType = {
  productName: string;
  productQuantity: number;
  productPrice: number;
};

export type BaseProductType = {
  name: string;
  price: number;
  quantity: number;
  prepTime: number;
  ingredients: IngredientType[];
};

export type BaseCustomerType = {
  name: string;
  age: number;
};

export type Statistics = CustomerOperatorPoolStatisticsTemplate | CustomerQueueStatisticsTemplate | OrderStatisticsTemplate | PaymentStatisticsTemplate;

export type StatisticsProviders = 'OperatorStatistics' | 'CustomerStatistics' | 'OrderStatistics' | 'PaymentStatistics';

export type AggregatedStatisticsType = Record<string, string | Statistics>;
/**
 * Object containing key-value pairs of all statistics providers
 *
 * provider -- Name of the class that generates statistics (key)
 *
 * monitorMethod --  Method that returns statistics (value)
 */
export type StatisticsSources = {
  provider: string;
  monitorMethod: () => Statistics;
}
/**
 * Helper type alias. It enforces that type 'T' must extend 'U'.
 *
 * This can be used to ensure that a certain type 'T' is always a subtype of another type 'U'.
 *
 * e.g.
 *
 * class MyClass {
 *   propertyA: string;
 *   propertyB: number;
 *   propertyC: number[];
 * }
 *
 * type MyType1 = MustExtend<keyof MyClass, "propertyA" | "propertyB">; // okay
 *
 * type MyType2 = MustExtend<keyof MyClass, "propertyA" | "propertyC" | "heyThere">; // error!
 *
 */
export type MustExtend<U, T extends U> = T;
