/**
 * Transaction statuses.
 * 
 * created - status of Transaction when it is first created by the PoS.
 * processing - status of Transaction during the ongoing authorization flow.
 * approved - status of Transaction when it is approved by both the Issuer and Acquirerer Banks.
 * denied - status of Transaction when it is denied by either the Issuer or Acquirerer Bank.
 * cancelled - status of Transaction when Customer cancelled payment before payment was done.
 */
export const enum TransactionStatuses {
    created = 'created',
    processing = 'processing',
    approved = 'approved',
    denied = 'denied',
    cancelled = 'cancelled'
}