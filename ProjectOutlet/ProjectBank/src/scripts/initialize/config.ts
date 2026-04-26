// If this setting is set to 'true', the number of Customers initiating payment will be CUSTOMERS_NUMBER.
// Otherwise, an infinite number of Customers continuously initiate payment until user stops the execution.
export let FINITE_NUMBER_OF_CUSTOMERS = true;
// Number of Customers to create. The value doesn't matter if FINITE_NUMBER_OF_CUSTOMERS is set to 'false'.
export let CUSTOMERS_NUMBER = 20;
// Delay in milliseconds between 2 consecutive Customers initiating payment to Outlet.
export let CUSTOMERS_DELAY = 900;
// Delay in milliseconds since customer initiates payment until they leave.
export let CUSTOMER_TTL = 200;
// Min delay in milliseconds since customer initiates payment until they leave.
export let MIN_CUSTOMER_TTL = 20;
// Max delay in milliseconds since customer initiates payment until they leave.
export let MAX_CUSTOMER_TTL = 100000;
// Minimum price of an Order a Customer can place.
export let MIN_CUSTOMER_ORDER_PRICE = 400;
// Maximum price of an Order a Customer can place.
export let MAX_CUSTOMER_ORDER_PRICE = 1650;
// Delay in milliseconds until EOD.
export let EOD = 5000;
// Maximum payment allowed on a Standard Card.
export let MAX_TRANSFER_CARD_TYPE_STANDARD = 80;
// Maximum payment allowed on a Premium Card.
export let MAX_TRANSFER_CARD_TYPE_PREMIUM = 120;
// Minimum amount for initial funds on a Card Account.
export let CARD_ACCOUNT_INITIAL_FUNDS_MIN = 70;
// Maximum amount for initial funds on a Card Account.
export let CARD_ACCOUNT_INITIAL_FUNDS_MAX = 150;
// Initial buffer funds amount a Bank has in the Transfond when first registering.
export let BANK_TRANSFOND_INITIAL_BUFFER_FUNDS = 700;
// Minimum buffer funds amount a Bank has to have in the Transfond.
export let BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD = 600;
// Maximum buffer funds amount a Bank can have in the Transfond until it is called to receive the difference.
export let BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD = 800;
// Initial funds of an Issuer Bank when it is first created.
export let ISSUER_BANK_INITIAL_FUNDS = 50000;
// Initial funds of an Acquirerer Bank when it is first created.
export let ACQUIRERER_BANK_INITIAL_FUNDS = 14000;
// // Initial funds of a Mixed Type Bank when it is first created.
export let MIXED_TYPE_BANK_INITIAL_FUNDS = 30000;
// Flag indicating if monitor functionality is enabled.
export let MONITOR_ENABLED = true;
// Time interval in ms at which to run monitor job.
export let MONITOR_JOB_DELAY = 2000;
// Monitor job name.
export let MONITOR_JOB_NAME = 'statistics-job';
// Monitor job scheduler name.
export let MONITOR_SCHEDULER_NAME = 'statistics-job-scheduler';

export let projectConfig = {
    FINITE_NUMBER_OF_CUSTOMERS,
    CUSTOMERS_NUMBER,
    CUSTOMERS_DELAY,
    CUSTOMER_TTL,
    MIN_CUSTOMER_TTL,
    MAX_CUSTOMER_TTL,
    MIN_CUSTOMER_ORDER_PRICE,
    MAX_CUSTOMER_ORDER_PRICE,
    EOD,
    MAX_TRANSFER_CARD_TYPE_STANDARD,
    MAX_TRANSFER_CARD_TYPE_PREMIUM,
    CARD_ACCOUNT_INITIAL_FUNDS_MIN,
    CARD_ACCOUNT_INITIAL_FUNDS_MAX,
    BANK_TRANSFOND_INITIAL_BUFFER_FUNDS,
    BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD,
    BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD,
    ISSUER_BANK_INITIAL_FUNDS,
    ACQUIRERER_BANK_INITIAL_FUNDS,
    MIXED_TYPE_BANK_INITIAL_FUNDS,
    MONITOR_ENABLED,
    MONITOR_JOB_NAME,
    MONITOR_SCHEDULER_NAME
};

/**
 * Sets the config values to default values.
 * To be used in case project schema provided by the user is not validated.
 */
export function setDefaultConfig() {
    FINITE_NUMBER_OF_CUSTOMERS = true;
    CUSTOMERS_NUMBER = 20;
    CUSTOMERS_DELAY = 900;
    CUSTOMER_TTL = 200;
    MIN_CUSTOMER_TTL = 20;
    MAX_CUSTOMER_TTL = 100000;
    MIN_CUSTOMER_ORDER_PRICE = 400;
    MAX_CUSTOMER_ORDER_PRICE = 1650;
    EOD = 5000;
    MAX_TRANSFER_CARD_TYPE_STANDARD = 80;
    MAX_TRANSFER_CARD_TYPE_PREMIUM = 120;
    CARD_ACCOUNT_INITIAL_FUNDS_MIN = 70;
    CARD_ACCOUNT_INITIAL_FUNDS_MAX = 150;
    BANK_TRANSFOND_INITIAL_BUFFER_FUNDS = 8000;
    BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD = 6000;
    BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD = 9000;
    ISSUER_BANK_INITIAL_FUNDS = 700;
    ACQUIRERER_BANK_INITIAL_FUNDS = 600;
    MIXED_TYPE_BANK_INITIAL_FUNDS = 800;
    MONITOR_ENABLED = true;
    MONITOR_JOB_DELAY = 2000;
    MONITOR_JOB_NAME = 'statistics-job';
    MONITOR_SCHEDULER_NAME = 'statistics-job-scheduler';
}