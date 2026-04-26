// Messages for Wallet
export enum WalletMessages {
  // errors
  invalidAmount = 'The minimum amount for wallet transactions is 5',
  debitMoreThanBalance = 'Insufficient funds',
  invalidWallet = 'Invalid wallet',
  // messages
  delete = 'Wallet was deleted successfully!',
  updateAmount = 'Updated amount= ',
}

// Messages for Entry
export enum EntryMessages {
  // errors
  invalidName = 'Product name cannot be empty',
  invalidQuantity = 'Product quantity cannot be less than 1',
  invalidProduct = 'Invalid product',
}

// Messages for Order
export enum OrderMessages {
  // errors
  emptyOrder = "Order doesn't have any entries yet",
  noEntry = 'Entry not found',
  expiredOrder = 'Order is expired!',
  mustBeNew = 'Order must be new',
  mustBeInProgressToAdd = 'Cannot add entries if order is not in progress',
  mustBeClosed = 'Cannot delete entries if order is still open',
  noOrder = "Order doesn't exist",
  invalidEntry = 'Invalid entry',
  mustBeDone = 'Order must be done for the customer to get a refund',
  rollbackFail = "Order rollback failed. order shouldn't be done nor abandoned",
  expiredBeforePay = 'Order has expired before payment!',
  expiredAfterPay = 'Order has expired after payment!',

  // messages
  rollback = 'Order rollback successfully!',
  removeEntry = 'Entry removed successfully!',
  readyToPay = 'Order is ready for payment!',
  done = 'Order is completed!',
}

// Messages for Transaction
export enum TransactionMessages {
  // errors
  noTransaction = 'Transaction not found',
  mustNotBeCompleted = 'Cannot rollback a completed transaction',
  expired = 'Transaction has expired',
  // messages
  remove = 'Transaction removed successfully!',
  rollback = 'Transaction rollback successfully!',
  process = 'Payment processed successfully!',
  transactionCompleted = 'Transaction is completed!',
  // createTransaction = 'Transaction is getting created...',
  // processTransaction = 'Transaction is being processed...',
}

// Messages for Central Order System
export enum CentralOrderSystemMessages {
  // errors
  mustNotBeCompleted = 'Cannot rollback a completed order',
  mustBeReadyToPay = 'Order should not receive entries anymore, to start the transaction',
  mustBeInProgress = 'Order must be in progress to close it',
  noTransaction = 'Cannot refund a transaction that is not completed',
  transactionMustBeCompleted = 'Transaction should be completed in order to get a refund',
}

// Messages for Payment System
export enum PaymentSystemMessages {
  // errors
  holderExists = 'Holder already has a wallet',
  noWallet = 'No wallet found',
  noTransaction = 'Transaction not found',
  emptySystem = 'There are no wallets currently in the system',
  returnPaymentFail = "Cannot return payment if the initial transaction doesn't exist",
  wrongTransactionState = "Cannot pay for an order if the transaction isn't registered",
  paymentFailed = 'Payment failed.',
}

// Messages for Customer
export enum CustomerMsg {
  invalidNumberOfProductsToOrder = 'Attempted to initialize a Customer with an invalid order size!',
  noProducts = 'Customer has 0 products to choose from!',
  invalidCustomerState = 'Customer is not in the right state to place an order!',
  orderIsDone = 'Customer has nothing else to order!',
  askForMenu = 'May I get the menu, please!',
  askForCheck = 'May I get the check, please!',
  thankForProducts = 'Thank you!\n',
  positiveOrder = 'asdasd',
  noWallet = 'Attempted to pay without a wallet!',
  leave = 'has left!\n',
  expiredBeforePay = 'Customer expired before payment!',
  expiredAfterPay = 'Customer expired after payment!',
}

// Messages for Customer Operator
export enum CustomerOperatorMsg {
  startInteractionInvalidCustomerOperatoState = 'Attempted to talk to a Customer while Customer Operator was not in the right state!',
  getOrderInvalidCustomerOperatorState = 'Attempted to take the order of the Customer while Customer Operator was not in the right state!',
  orderAlreadyTaken = 'Attempted to take the order of the Customer a second time!',
  initPaymentInvalidOrderState = 'Attempted to initate payment when order was in a invalid state!',
  handleAcceptedPaymentNoOrder = 'Attempted to handle positive flow without adding an order in the Central Order System!',
  handleAcceptedPaymentInvalidOrderState = 'Attempted to handle positive flow while order was not in the right state!',
  handleNegativeFlowNoOrder = 'Attempted to handle negative flow without adding an order in the Central Order System!',
  makeOrderNoProducts = 'Attemped to prepare an order that has no products!',
  addOrderEntryNoOrderId = 'Attempted to add a product to an order without knowing the id of the customer!',
  restoreQuantityNoProductName = 'Attempted to restore products quantity for an order that has no products!',
  restoreQuantityNoProductQuantity = 'Attempted to restore products quantity for an that has no quantity!',
  dialogGreeting = 'Hello, what can I get for you?',
  dialogShowMenu = 'Sure, this is our menu:',
  dialogAddToOrder = 'Added to the order!\n',
  dialogFinalOrder = 'Your final order will be:',
  dialogNoProductQuantity = "I'm sorry, but we are not able to serve:",
  dialogHandCheck = 'Sure, this will be the check:',
  dialogHandProducts = 'This will be your order:',
  dialogPickUp = 'You may go to the pickup area, the food will be ready soon!\n',
  dialogPreparingProcess = 'is now preparing the ordered products...\n',
  dialogTransactionFailed = "I'm sorry, the transaction has failed!",
  dialogInteractionStarted = 'Customer - Customer Operator interaction has started!\n',
  dialogRestoreQuantity = 'is restoring products quantity...\n',
  dialogCreated = 'prepared successfully!\n',
  dialogNoOrder = "I'm sorry, we can't prepare anything from what you've requested!\n",
}

// Messages for Customer Operator Pool
export enum CustomerOperatorPoolMsg {
  addMaxSizeExceeded = 'Customer Operato Pool is at the maximum number of Customer Operators, no Customer Operator can be added!\n',
  addDuplicateIds = "Attempted to add a Customer Operator that's already in the pool!",
  addSuccess = 'Customer Operator added successfully!',
  noCustomerOperator = 'Attempted to get a free Customer Operator from an empty pool!',
  noFreeCustomerOperator = 'All Customer Operators are busy!\n',
  notFound = 'No Customer Operator with this id!',
  removeMinLimit = 'Customer Operato Pool is at the minimum number of Customer Operators, no Customer Operator can be removed!',
  removeSuccess = 'Customer Operator removed successfully!',
}

// Messages for Customer Queue
export enum CustomerQueueMsg {
  createSuccess = 'Customer Queue created successfully!',
  creationNoCustomers = 'Attempted to create a Customer Queue based on an empty array!',
  creationMaxSizeExceeded = 'Attempted to create a Customer Queue that exceeds the maximum size!',
  enqueueSuccess = 'Customer enqueued successfully!',
  enqueueMaxSizeExceeded = 'Attempted to add a Customer to a full queue!\n',
  enqueueDuplicateIdsForCustomers = "Attempted to add a Customer that's already in the queue!",
  dequeueSuccess = 'Customer dequeued successfully!',
  dequeueEmpty = 'Attempted to dequeue from an empty queue!',
  revalidationInternal = 'Something very wrong when revalidating the Customer Queue.',
  revalidationSuccess = 'has been removed from the queue, TTL expired!\n',
}

// Messages for Menu
export enum MenuMsg {
  createSuccess = 'Menu created successfully!',
  creationNoProducts = 'Attempted to create a Menu with no Products!',
  creationDuplicateNamesForProducts = 'Attempted to create a Menu with duplicate names for Products!',
  productFound = 'Product has been found!',
  productNotFound = 'No Product with this name!',
}

// Messages for Product
export enum ProductMsg {
  createSuccess = 'Product created successfully!',
  noProductName = 'Attempted to create a Product with no name!',
  creationNegativePrice = 'Attempted to create a Product with a negative price!',
  creationBelowOneQuantity = 'Attempted to create a Product with quantity less than 1!',
  creationDecimalQuantity = 'Attempted to create a Product with quantity as a decimal number!',
  decreaseSuccess = 'Product quantity decreased successfully!',
  belowOneDecreaseQuantity = 'Attempted to decrease Product quantity using a value less than 1!',
  decimalAmountDecreaseQuantity = 'Attempted to decrease Product quantity using a decimal number!',
  decreaseExceedingAmount = "Attempted to decrease Product quantity passed it's limit!",
  increaseSuccess = 'Product quantity increased successfully!',
  belowOneIncreaseQuantity = 'Attempted to increase Product quantity using a value less than 1!',
  decimalAmountIncreaseQuantity = 'Attempted to increase Product quantity using a decimal number!',
}

// Messages for Recipe
export enum RecipeMsg {
  createSuccess = 'Recipe created successfully!',
  noIngredients = 'Attempted to create a Recipe with no ingredients!',
  duplicateNamesForIngredients = 'Attempted to create a Recipe with duplicate names for ingredients!',
  belowOneTime = 'Attempted to create a Recipe with a zero or negative prep time!',
  decimalPrepTime = 'Attempted to create a Recipe with prep time as a decimal number!',
}

// Messages for Monitor
export enum MonitorMsg {
  jobNotCollected = 'Attempted to start worker without collecting a job first!',
}

// Messages for Statistics
export enum RegisterMesages {
  registeredMethod = 'was successfully registered!',
}
