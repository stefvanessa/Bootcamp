import { Outlet } from "../mocks";

/**
 * Creates an Outlet.
 */
export function createOutlet(name: string): Outlet {
    let outlet = new Outlet(name);
    console.log("[>] Created new Outlet " + name + ".");

    return outlet;
}