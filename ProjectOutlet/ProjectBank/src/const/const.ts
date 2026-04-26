// Card
export const CARD_TYPE_STANDARD = 'STANDARD';
export const CARD_TYPE_PREMIUM = 'PREMIUM';

// Hash
export const HASH_TYPE = 'sha1';

// Bank
export const BANK_ISSUER = 'ISSUER';
export const BANK_ACQUIRERER = 'ACQUIRERER';
export const BANK_MIXED = 'MIXED';
export const BANK_ALREADY_IN_REGISTRAR = 'Bank already registered in the Transfond registrar.';
export const BANK_ALREADY_IN_GLOBAL_MAP = 'Bank already registered in the Global Bank Map.';
export const BANK_SUCCESSFULLY_ADDED_TO_REGISTRAR = 'Bank successfully added to the Transfond registrar.';
export const BANK_BUFFER_FUNDS_SUCCESSFULLY_UPDATED_IN_REGISTRAR = 'Bank buffer funds successfully updated in the Transfond registrar.';
export const BANK_PENDING_FUNDS_SUCCESSFULLY_UPDATED_IN_REGISTRAR = 'Bank pending funds successfully updated in the Transfond registrar.';
export const BANK_PENDING_APPROVED_TRANSACTIONS_SUCCESSFULLY_UPDATED_IN_REGISTRAR = 'Bank approvedTransactions successfully updated in the Transfond registrar.';
export const BANK_SUCCESSFULLY_ADDED_TO_GLOBAL_MAP = 'Bank successfully added to the Global Bank Map';

// Transaction
export const TRANSACTION_INSTANT = 'instant';   // instantly remove amount from Customer Card
export const TRANSACTION_NORMAL = 'pending';   // remove amount from Customer Card at EOD
export const DEFAULT_TRANSFER_TYPE = TRANSACTION_NORMAL;
export const TRANSACTION_NOT_APPROVED = 'Transaction not approved.';
export const TRANSACTION_SUCCESSFULLY_ADDED = 'Transaction successfully added.';

// Account, Card, PoS
export const POS_ACCOUNT_INITIAL_FUNDS = 0;
export const ACCOUNT_INIT_ID_STRING = '';
export const CardAccount = 'CardAccount';
export const PoSAccount = 'PoSAccount';
export const POS_ALREADY_ISSUED = "Outlet already has a PoS issued.";
export const CARD_ALREADY_ISSUED = "Customer already has a Card issued.";

// Transfond
export const TRANSFOND_NAME = 'Transfond Name';

// Info
export const OBJECT_NOT_FOUND_IN_DATA_FILE = 'Object not found in data file.';

// String
export const EMPTY_STRING = '';
export const TRANSFER_FUNDS_SUCCESSFUL = 'Transfer funds operation completed successfully.';

// Op Types
export const UPDATE_ACCOUNT_OP_TYPE_FUNDS = 'funds';
export const UPDATE_ACCOUNT_OP_TYPE_ADD_TRANSACTION = 'addTransaction';
export const UPDATE_ACCOUNT_OP_TYPE_CLEAR_NEW_TRANSACTIONS = 'clearApprovedTransactions';
export const UPDATE_ACCOUNT_OP_TYPE_MOVE_TRANSACTIONS_TO_HISTORY = 'moveTransactionsToHistory';
export const UPDATE_ACCOUNT_OP_TYPE_STATUS = 'status';
export const UPDATE_ACCOUNT_OP_TYPE_REMOVE_TRANSACTION = 'removeTransaction';

export const UPDATE_BANK_INFO_OP_TYPE_FUNDS = 'funds';
export const UPDATE_BANK_INFO_OP_APPROVED_TRANSACTIONS = 'approvedTransactions';

export const OPERATION_INCREMENT = 'increment';
export const OPERATION_DECREMENT = 'decrement';

export const ACQUIRERER_OP_TYPE_RECEIVE = 'RECEIVE';
export const ACQUIRERER_OP_TYPE_RETURN = 'RETURN';

// Log Colours
export const consoleLogYellow = "\x1b[33m%s\x1b[0m";
export const consoleLogBlue = "\x1b[34m%s\x1b[0m";
export const consoleLogCyan = "\x1b[36m%s\x1b[0m";
export const consoleLogGreen = "\x1b[32m%s\x1b[0m";
export const consoleLogRed = "\x1b[31m%s\x1b[0m";
export const consoleLogMagenta = "\x1b[35m%s\x1b[0m";
export const consoleLogGray = "\x1b[90m%s\x1b[0m";

// File, I/O
/**
 * Maximum retries to update file.
 */
export const MAX_FILE_UPDATE_RETRIES = 5;
/**
 * Milliseconds to wait before retrying to update file.
 */
export const MS_DELAY_FILE_UPDATE_RETRY = 100;