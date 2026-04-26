import { IssuerBank, AcquirererBank } from "../../bank";

/**
 * GlobalIssuerBanksMap Map that contains issuer bank Ids associated with their instance.
 */
export let GlobalIssuerBanksMap: Map<string, IssuerBank>;

/**
 * GlobalAcquirererBanksMap Map that contains acquirerer bank Ids associated with their instance.
 */
export let GlobalAcquirererBanksMap: Map<string, AcquirererBank>;

/**
 * Assigns GlobalIssuerBanksMap and GlobalAcquirererBanksMap empty Maps.
 * Has to be called at the beginning of the main program.
 */
export function initializeGlobalBanksMaps() {
    GlobalIssuerBanksMap = new Map<string, IssuerBank>();
    GlobalAcquirererBanksMap = new Map<string, AcquirererBank>();
}