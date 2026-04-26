// CLASSES
import { Product } from '../bzl/product';

// TYPES
import { MustExtend } from './types';

/**
 * Contract for restricting the shape of each object in the menuConfig array.
 * It keeps the options for building a menu in sync with the get methods of the Product Class.
 */
export interface MenuBuilderConstraints {
  headerName: string;
  valueGetter: MustExtend<keyof Product, 'getName' | 'getPrice' | 'getNameOfIngredients'>;
}

/**
 *
 */
export interface ValidationResultInterface {
  isValid: boolean;
  reason?: string;
}

export interface CustomerQueueStatisticsTemplate {
  totalCustomers: number;
  queueCustomers: number;
  progressCustomers: number;
  happyCustomers: number;
  sadCustomers: number;
}

export interface CustomerOperatorPoolStatisticsTemplate {
  activeCustomerOperators: number;
  inactiveCustomerOperators: number;
}

export interface OrderStatisticsTemplate {
  totalOrders: number;
  completedOrders: number;
  failedOrders: number;
  ordersInProgress: number;
}

export interface PaymentStatisticsTemplate {
  totalTransactions: number;
  failedTransactions: number;
  completedClientTransactions: number;
  completedRefunds: number;
  transactionsInProgress: number;
  totalCoins: number;
}

export interface Statistics {
  operatorStatistics: CustomerOperatorPoolStatisticsTemplate;
  customerStatistics: CustomerQueueStatisticsTemplate;
  orderStatistics: OrderStatisticsTemplate;
  paymentStatistics:PaymentStatisticsTemplate;
}
