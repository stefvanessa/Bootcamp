import { consoleLogRed, ERR_INVALID_PROJECT_SCHEMA } from "../const";
import { BankCustomer } from "../customer";
import { Transfond } from "../transfond";
import { initializeBanks, initializeGlobalBanksMaps, initializeOutlet, registerBankStatistics } from "./initialize";
import { projectConfig, CUSTOMERS_DELAY, EOD, setDefaultConfig, FINITE_NUMBER_OF_CUSTOMERS } from "./initialize/config";
import { initializeCustomer, initializeCustomers } from "./initialize/initializeCustomers";
import { doBankMonitorWrite } from "./monitor/doBankMonitorWrite";
import { validateProjectSchema } from "./validate";

// validate project schema
const validateSchema = validateProjectSchema(projectConfig);

if (!validateSchema) {  // project schema validation failed
    console.log(consoleLogRed, ERR_INVALID_PROJECT_SCHEMA);
    // fallback to default config
    setDefaultConfig();
}
// initialize global Banks instances data structure
initializeGlobalBanksMaps();

// get Transfond instance
const transfond = Transfond.getInstance();

(async () => {
    try {
        // initialize Banks
        const { issuerBanks, acquirererBank } = await initializeBanks();
        // initialize Outlet
        const outlet = await initializeOutlet(acquirererBank);
        // register statistics
        registerBankStatistics(issuerBanks, [acquirererBank], [outlet]);

        // collect and write bank monitor registered statistics
        await doBankMonitorWrite();

        if (FINITE_NUMBER_OF_CUSTOMERS) {    // run payment flow with finite number of Customers
            // initialize Customers
            const customers: BankCustomer[] = await initializeCustomers(issuerBanks);
            if (!customers.length) {    // no Customers in Outlet
                console.log(consoleLogRed, "No customers in Outlet.");
                return;
            }

            // Customers initiate payment
            for (let i = 0; i < customers.length; i++) {
                setTimeout(() => {
                    customers[i]!.pay(outlet);
                }, CUSTOMERS_DELAY * i);
            }
        } else {    // Customers initiate payment until stopping the program
            setInterval(async () => {
                const newCustomer = await initializeCustomer(issuerBanks);
                newCustomer.pay(outlet);
            }, CUSTOMERS_DELAY);
        }

        // Transfond runs EOD flow
        setInterval(() => {
            transfond.runEODFlow();
        }, EOD);
    } catch (e) {
        console.log(consoleLogRed, (e as Error).message);
    }
})();