/**
 * Card Statuses.
 * 
 * If a Card is active it can be used by a Customer to make a payment.
 * If it is inactive, it cannot be used to make a payment.
 */
export enum CardStatuses {
    active = 'active',
    inactive = 'inactive'
}