import { AcquirererBank } from "../bank";
import { consoleLogRed } from "../const";
import { Outlet } from "../mocks";

/**
 *  A given Acquirerer Bank creates a PoS Account for a given Outlet.
*/
export async function createPoSAccount(acquirererBank: AcquirererBank, outlet: Outlet) {
    try {
        await acquirererBank.createPoSAccount(outlet);
        console.log("[>] Acquirerer Bank " + acquirererBank.getName() + " created new PoS Account for Outlet " + outlet.getName() + ".");
    } catch (e) {
        console.log(consoleLogRed, (e as Error).message);
    }
}