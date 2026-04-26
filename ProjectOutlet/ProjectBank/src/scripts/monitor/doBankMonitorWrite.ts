import { BankMonitor } from "../../monitor";

/**
 * Bank Monitor collects and writes the registered statistics to the monitr file.
 */
export async function doBankMonitorWrite() {
    // get Bank Monitor instance
    const bankMonitor = BankMonitor.getInstance();
    // BankMonitor collects and writes statistics
    await bankMonitor.collect();
    bankMonitor.write();
}