/**
 * Point of Sale states.
 * 
 * available - State of PoS when it is not processing a payment.
 * inProgress - State of PoS when it is processing a payment.
 */
export const enum PointOfSaleStatuses {
    available = 'available',
    inProgress = 'inProgress'
}