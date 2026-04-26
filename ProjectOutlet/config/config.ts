import { MenuBuilderConstraints } from './interfaces';
import { BaseProductType } from './types';
import { EntryMessages, WalletMessages } from './messages';

/**
 * Time to leave for Customer, Order and Transaction.
 * - Customer TTL: Controls how much time the Customer will wait, when the time is up, the Customer will leave.
 * - Order TTL: Controls how much time can pass between order creation and the Customer reciving his products.
 * - Transaction: Controls how much time can pass between transaction creation and transaction payment.
 */
export enum DEFAULT_TTL {
  customer = 3000000,
  order = 300000,
  transaction = 30000000,
}

// CUSTOMER DEFAULTS
export const MAX_CUSTOMERS = 10; // the maximum number of Customers that can be in the queue at the same time.
export const NEW_CUSTOMER_INTERVAL = 1900; // the time it takes for a new Customer to be added to the queue.
export const OrderRange = {
  min: 1,
  max: 5,
} as const; // Customer will order a number of products ranging for 'min' to 'max'

// CUSTOMER OPERATOR DEFAULTS
export const MIN_CUSTOMER_OPERATORS = 5; // the minimum number of Customer Operators that need to be in the pool.
export const MAX_CUSTOMER_OPERATORS = 50; // the maximum number of Customer Operators that can be in the pool at the same time.
export const NEW_INTERACTION_INTERVAL = 2100; // the time it takes for a new Customer - Customer Operator interaction to start.
export const DEFAULT_CUSTOMER_OPERATOR_NAME = 'DEFAULT CUSTOMER';

// WALLET
export const MIN_WALLET_ACTION = 5;
export const MIN_QUANTITY = 1;
export const INCREASE_ORDER_NUMBER = 100;
export const MIN_CUSTOMER_WALLET_CREDIT = 5;
export const MAX_CUSTOMER_WALLET_CREDIT = 300;
export const POSITIVE_CUSTOMER_WALLET_CREDIT = 9999999;
export const NEGATIVE_CUSTOMER_WALLET_CREDIT = 5;
export const DEFAULT_WALLET_CURRENCY = 'coin';
export const DEFAULT_CUSTOMER_WALLET_AMOUNT = 0;
export const WalletValidationResults = {
  valid: { isValid: true },
  invalidAmount: { isValid: false, reason: WalletMessages.invalidAmount },
  insufficientBalance: {
    isValid: false,
    reason: WalletMessages.debitMoreThanBalance,
  },
};

// ENTRY
export const EntryValidationResults = {
  valid: { isValid: true },
  invalidQuantity: { isValid: false, reason: EntryMessages.invalidQuantity },
  invalidName: { isValid: false, reason: EntryMessages.invalidName },
};

// PRODUCTS
const PRODUCT_1: BaseProductType = {
  name: 'PIZZA',
  price: 15,
  prepTime: 2000,
  quantity: 100000,
  ingredients: [
    { name: 'Ingredient A', quantity: 1 },
    { name: 'Ingredient B', quantity: 1 },
    { name: 'Ingredient C', quantity: 1 },
  ],
};
const PRODUCT_2: BaseProductType = {
  name: 'PASTA',
  price: 25,
  prepTime: 3000,
  quantity: 20000,
  ingredients: [
    { name: 'Ingredient A', quantity: 1 },
    { name: 'Ingredient B', quantity: 1 },
    { name: 'Ingredient C', quantity: 1 },
    { name: 'Ingredient D', quantity: 1 },
    { name: 'Ingredient E', quantity: 1 },
  ],
};
const PRODUCT_3: BaseProductType = {
  name: 'SALAD',
  price: 20,
  prepTime: 1000,
  quantity: 170000,
  ingredients: [
    { name: 'Ingredient A', quantity: 1 },
    { name: 'Ingredient B', quantity: 1 },
  ],
};

// MENU
export const BASE_MENU_TEMPLATE: MenuBuilderConstraints[] = [
  { headerName: 'name', valueGetter: 'getName' },
  { headerName: 'price', valueGetter: 'getPrice' },
  { headerName: 'ingredients', valueGetter: 'getNameOfIngredients' },
];
export const BASE_MENU = [PRODUCT_1, PRODUCT_2, PRODUCT_3];

// TRANSACTION
export const TRANSACTION_CREATION_TIME = 1500;
export const TRANSACTION_PROCESS_TIME = 3000;

// ORDER
export const ORDER_AMOUNT_AFTER_ROLLBACK = 0;

// STATISTICS
export const INTERVAL_TO_DISPLAY_STATISTICS = 500;
