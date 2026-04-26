/**
 * Indicates if a Bank is operational.
 * 
 * A Bank is in service during normal operation.
 * A Bank is out of service when encountering a non-recoverable error. If a Bank is out of service, it instantly denies any Transaction.
 * A Bank is in the settlement state at EOD while Transfond is transferring funds, 
 * so it can't add any additional transactions until it becomes operational again.
 */
export const enum BankStates {
    inService = 'inService',
    outOfService = 'outOfService',
    settlement = 'settlement'
}