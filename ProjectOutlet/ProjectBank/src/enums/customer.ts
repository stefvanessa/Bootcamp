/**
 * Customer states.
 * 
 * idle - the initial customer state when a customer is created.
 * inProgress - the state in which the customer is set to be in when initiating a payment.
 * expired - the state the customer is in when he leaves after their TTL expires
 * happy - the state in which the customer is set to be in when payment is successful.
 * sad - the state in which the customer is set to be in when payment is not successful.
 */
export const enum CustomerStates {
    idle = 'idle',
    inProgress = 'inProgress',
    expired = 'ttlExpired',
    happy = 'happy',
    sad = 'sad'
}