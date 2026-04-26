/**
 * IDLE = Customer is waiting in the queue.
 *
 * BUSY = Customer is interacting with the Customer Operator
 * He may:
 * - view the menu;
 * - choose products from the menu;
 * - pay the order;
 * - wait for the products to be prepared;
 * - pick up the ordered products.
 *
 * EXPIRED = Customer left before reciving his ordered products.
 */
export enum CustomerState {
  idle = 'IDLE',
  busy = 'BUSY',
  expired = 'TTL_EXPIRED',
}

/**
 * IDLE = Customer Operator is in the pool but he does not have a Customer to serve. He is free.
 *
 * BUSY = Customer Operator is interacting with the Customer, he is at the frontdesk.
 * He may:
 * - show the menu;
 * - add new products to the order;
 * - initiate the payment process;
 * - give the finished products to the customer.
 *
 * COOKING = Customer Operator is preparing the products.
 */
export enum CustomerOperatorState {
  idle = 'IDLE',
  busy = 'BUSY',
  cooking = 'COOKING',
}

/**
 * States of an order:
 *
 * NEW = The order has been created but not yet started (default)
 *
 * IN PROGRESS = Entries are being added to the order
 *
 * READY TO PAY = The order is completed but not yet paid
 *
 * PAID = The order is paid
 *
 * DONE = The order is served to customer
 *
 * ABANDONED = Client TTL/Transaction TTL expired
 *
 * EXPIRED = The TTL of the order had expired
 */
export enum OrderState {
  new = 'New',
  inProgress = 'In Progress',
  readyToPay = 'Ready to pay',
  paid = 'Paid',
  done = 'Done',
  abandoned = 'Abandoned',
  expired = 'Expired',
}

/**
 * Status of a transaction:
 *
 * PENDING = The transaction is initiated but not yet processed 
 *
 * PROCESSING = The transaction is being actively processed
 *
 * APPROVED = The transaction has been successfully completed
 *
 * FAILED = The transaction failed due to insufficient funds
 *
 * CANCELED = The Client TTL/Order TTL expired
 *
 * EXPIRED = The TTL of the transaction had expired
 */
export enum TransactionStatus {
  pending = 'Pending',
  processing = 'Processing',
  approved = 'Approved',
  failed = 'Failed',
  canceled = 'Canceled',
  expired = 'Expired',
}

/**
 * Status of the order system:
 *
 * PENDING = The system has received an order and it's processing it.
 *
 * IDLE = The system is waiting for new orders or tasks (default)
 */
export enum OrderSystemStatus {
  working = 'Working',
  idle = 'Idle',
}

/**
 * Status of the payment system:
 *
 * WORKING = The payment system is processing the payment
 *
 * IDLE = The payment system is idle, awaiting payment requests. (default)
 */
export enum PaymentSystemStatus {
  working = 'Working',
  idle = 'Idle',
}

/**
 * Type of action to be done on wallet:
 *
 * CREDIT = For adding money
 *
 * DEBIT = For retrieving money
 */
export enum WalletAction {
  credit = 'Credit',
  debit = 'Debit',
}

/**
 * Reasons for rollback:
 * 
 * ORDER_EXPIRED = When order expires
 * 
 * CLIENT_EXPIRED = When client expires
 * 
 * TRANSACTION_EXPIRED = When transaction expires
 * 
 * TRANSACTION_EXPIRED = When transaction fails
 */
export enum RollbackReason {
  orderExpired = 'Order Expired',
  clientExpired = 'Client Expired',
  transactionExpired = 'Transaction Expired',
  transactionFailed = 'Transaction Failed',
}

/**
 * Types of payments:
 *
 * PLACE PAYMENT = Normal payment
 *
 * RETURN PAYMENT = Refunds
 */
export enum PaymentType {
  placePayment = 'Place Payment',
  returnPayment = 'Return Payment',
}

/**
 * Status that specifies if the arguments a certain method was called with are valid.
 */
export enum ValidationStatus {
  succes = 'SUCCESS',
  fail = 'FAIL',
}
