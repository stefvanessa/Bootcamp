// PoS
export const ERR_OUTLET_POS_NOT_INITIALIZED = 'PoS not initialized for Outlet.';
export const ERR_POS_NOT_AVAILABLE = 'PoS not available.';
export const ERR_POS_NOT_ISSUED_BY_BANK = 'Pos was not issued by this bank.';
export const ERR_POS_BUSY = 'PoS busy.';
export const ERR_OUTLET_ACCOUNT_CREATE_FAILURE = 'Acquirerer Bank failed to create an Acount for Outlet.';

// Bank
export const ERR_BANK_NOT_ASSIGNED_TO_NETWORK = 'Bank is not assigned to a network.';
export const ERR_BANK_NOT_FOUND_IN_GLOBAL_BANK_MAP = 'Bank not found in global bank map.';
export const ERR_BANK_NOT_FOUND_IN_TRANSFOND_REGISTRAR = 'Bank not found in transfond registrar.';
export const ERR_BANK_INFO_NOT_FOUND_IN_TRANSFOND_REGISTRAR = 'Bank info not found in transfond registrar.';
export const ERR_CAN_NOT_REGISTER_BANK_IN_TRANSFOND = 'Can not register bank in Transfond.';
export const ERR_BANK_NOT_FOUND_IN_GLOBAL_MAP = 'Bank not found in Bank Global Map.';
export const ERR_ACQUIRERER_BANK_AUTHORIZATION_FAILURE = 'Acquirerer bank authorization failure.';
export const ERR_ISSUER_BANK_AUTHORIZATION_FAILURE = 'Issuer bank authorization failure.';
export const ERR_BANK_SEND_FUNDS_FAILURE = 'Bank(s) failed to send funds to Transfond.';
export const ERR_BANK_INSUFFICIENT_FUNDS = 'Bank has insufficient funds.';
export const ERR_CARD_NOT_ISSUED_BY_BANK = 'Card was not issued by this bank.';
export const ERR_BANK_REGISTER_TO_TRANSFOND_FAILURE = 'Failed to register Bank to Transfond.';
export const ERR_BLOCK_HOLDER_FUNDS_FAILURE = 'Issuer bank block holder funds failure.';
export const ERR_BANK_OUT_OF_SERVICE = 'Bank out of service.';
export const ERR_MIXED_TYPE_BANK_PARENT_NOT_FOUND = 'Mixed type bank parent not found';
export const ERR_BANK_INSUFFICIENT_FUNDS_FOR_BUFFER_FUNDS = 'Insufficient Bank funds to update buffer funds.';

// Customer
export const ERR_CUSTOMER_CARD_NOT_INSTANTIATED = 'Customer card not instantiated.';
export const ERR_CUSTOMER_CARD_NOT_AVAILABLE = 'Customer card not available';
export const ERR_CUSTOMER_NAME_INVALID = 'Customer name invalid.';
export const ERR_CUSTOMER_AGE_INVALID = 'Customer age invalid.';

// File, I/O
export const ERR_INVALID_FILE_EXTENSION = 'Invalid file extension.';
export const ERR_INVALID_FILE_PATH = 'Invalid file path.';
export const ACCOUNT_ALREADY_IN_BANK_DATA_FILE = 'Account already in bank register.';
export const ERR_ACCOUNT_NOT_FOUND_IN_BANK_FILE = 'Account not found in Bank register.';
export const ERR_BANK_FILE_NOT_FOUND = 'Bank register not found.';
export const ERR_FILE_NOT_FOUND = 'File not found.';
export const ERR_UPDATE_FILE_MAX_RETRIES = 'Max retries for write file reached.';
export const ERR_BANK_MOVE_TRANSACTIONS_TO_HISTORY = 'Error moving bank\'s transactions to history.';
export const ERR_COULD_NOT_WRITE_TO_BANK_REGISTER = 'Could not write to bank register.';

// Card
export const ERR_COULD_NOT_ACTIVATE_CARD = 'Issuer bank could not activate Card.';
export const ERR_CARD_ACCOUNT_CREATE_FAILURE = 'Issuer Bank failed to create an Acount for Customer.';
export const ERR_INSUFFICIENT_FUNDS = 'Insufficient funds.';

// Transaction
export const ERR_TRANSACTION_NOT_CANCELLED = 'Transaction not cancelled.';
export const ERR_TRANSACTION_NOT_CANCELLED_OR_DENIED = 'Transaction not cancelled or denied.';
export const ERR_CAN_NOT_ADD_TRANSACTION_TO_ACCOUNT = 'Can\'t add transaction to account.';
export const ERR_MAX_TRANSFER_EXCEEDED = 'Max transfer allowed exceeded.';
export const ERR_NO_CORRESPONDING_TRANSACTION = 'No corresponding transaction found.';
export const ERR_COULD_NOT_TRANSFER_CANCELLED_TRANSACTION_TO_ISSUER = 'Could not transfer cancelled transaction to Issuer Bank.';

// Customer
export const ERR_CUSTOMER_CANCELLED_TRANSACTION = 'Customer cancelled transaction.';

// Project Schema
export const ERR_INVALID_PROJECT_SCHEMA = 'Invalid project schema. Falling back to default config values.';

// Monitor
export const ERR_STATISTICS_JOB_NOT_INITIALIZED = 'Statistics monitor job not initialized.';

// Transfond
export const ERR_COULD_NOT_SEND_BUFFER_FUNDS = 'Bank could not send buffer funds to Transfond.';

// Misc
export const ERR_INVALID_KEY = 'Invalid key.';
export const ERR_INVALID_VALUE = 'Invalid value.';
export const ERR_SINGLETON_NOT_INSTANTIATED = 'Singleton not instantiated.';
export const ERR_METHOD_NOT_IMPLEMENTED = 'Method not implemented.';
export const ERR_INVALID_METHOD_CALL = 'Invalid method call.';