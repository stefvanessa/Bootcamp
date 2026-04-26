import { z } from 'zod';

export const ProjectConfigSchema = z.object({
    FINITE_NUMBER_OF_CUSTOMERS: z.boolean(),
    CUSTOMERS_NUMBER: z.number().min(0),
    CUSTOMERS_DELAY: z.number().min(1),
    CUSTOMER_TTL: z.number().min(1),
    MIN_CUSTOMER_TTL: z.number().min(1),
    MAX_CUSTOMER_TTL: z.number().min(1),
    MIN_CUSTOMER_ORDER_PRICE: z.number().min(1),
    MAX_CUSTOMER_ORDER_PRICE: z.number().min(2),
    EOD: z.number().min(1),
    MAX_TRANSFER_CARD_TYPE_STANDARD: z.number().min(1),
    MAX_TRANSFER_CARD_TYPE_PREMIUM: z.number().min(1),
    CARD_ACCOUNT_INITIAL_FUNDS_MIN: z.number().min(1),
    CARD_ACCOUNT_INITIAL_FUNDS_MAX: z.number().min(1),
    BANK_TRANSFOND_INITIAL_BUFFER_FUNDS: z.number().min(1),
    BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD: z.number().min(1),
    BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD: z.number().min(2),
    ISSUER_BANK_INITIAL_FUNDS: z.number().min(1),
    ACQUIRERER_BANK_INITIAL_FUNDS: z.number().min(1),
    MIXED_TYPE_BANK_INITIAL_FUNDS: z.number().min(1),
    MONITOR_ENABLED: z.boolean(),
    MONITOR_JOB_NAME: z.string(),
    MONITOR_SCHEDULER_NAME: z.string()
}).refine((data) => data.MIN_CUSTOMER_ORDER_PRICE <= data.MAX_CUSTOMER_ORDER_PRICE, {
    message: 'Minimum order price has to be less than or equal than maximum order price'
}).refine((data) => data.BANK_TRANSFOND_BUFFER_FUNDS_MIN_THRESHOLD <= data.BANK_TRANSFOND_BUFFER_FUNDS_MAX_THRESHOLD, {
    message: 'Minimum transfond buffer funds has to be less than or equal than maximum transfond buffer funds'
}).refine((data) => data.CARD_ACCOUNT_INITIAL_FUNDS_MIN <= data.CARD_ACCOUNT_INITIAL_FUNDS_MAX, {
    message: 'Minimum initial funds on Card Account has to be less than or equal than maximum initial funds on Card Account'
}).refine((data) => data.MIN_CUSTOMER_TTL <= data.MAX_CUSTOMER_TTL, {
    message: 'Minimum customer TTL has to be less than or equal than maximum customer TTL'
}).refine((data) => data.CUSTOMERS_DELAY >= 150, {
    message: 'Minimum customer delay is 150 ms'
}).refine((data) => data.EOD >= 500, {
    message: 'Minimum EOD delay is 500 ms'
});