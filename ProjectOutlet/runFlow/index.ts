import { Util } from '../bzl';
import { INTERVAL_TO_DISPLAY_STATISTICS, NEW_CUSTOMER_INTERVAL, NEW_INTERACTION_INTERVAL } from '../config/config';
import {
  initMenu,
  initCustomerQueue,
  initCustomerOperatorPool,
  intiCentralOrderSystem,
  initMonitor,
  initRegister,
  initializeCustomers,
} from '../config/initialization';
import figlet from 'figlet';
import { CUSTOMERS_NUMBER, EOD, initializeBanks, initializeGlobalBanksMaps, issuePos, registerBankStatistics } from '../ProjectBank/src/scripts';
import { Transfond } from '../ProjectBank/src/transfond';
import { doBankMonitorWrite } from '../ProjectBank/src/scripts/monitor/doBankMonitorWrite';

async function start(): Promise<void> {
  // Print banner message.
  console.log(
    figlet.textSync('Project Outlet', {
      font: 'ANSI Regular',
      horizontalLayout: 'default',
      verticalLayout: 'default',
      width: 150,
      whitespaceBreak: true,
    })
  );

  const menu = initMenu();
  const customerQueue = initCustomerQueue();
  const customerOperatorPool = initCustomerOperatorPool(menu);
  const register = initRegister();
  const monitor = initMonitor();

  console.log(`Flow has started...\n`);

  // Regsiter statistics methods
  register.registerMethods('OrderStatistics', () => centralOrderSystem.monitorStatistics());
  register.registerMethods('OperatorStatistics', () => customerOperatorPool.monitorStatistics());
  register.registerMethods('CustomerStatistics', () => customerQueue.monitorStatistics());

  // Create a statistics logger job that runs every 'INTERVAL_TO_DISPLAY_STATISTICS' miliseconds.
  monitor.collect(() => register.aggregateStatistics(), INTERVAL_TO_DISPLAY_STATISTICS);
  // Reset statistics file.
  Util.clearFile('./monitor/stats.txt');
  // Start the statistics logger.
  monitor.write();

  // Project Bank
  // initialize global Banks instances data structure
  initializeGlobalBanksMaps();

  // initialize Banks
  const { issuerBanks, acquirererBank } = await initializeBanks();

  // initialize Central Order System
  const centralOrderSystem = intiCentralOrderSystem();
  // issue PoS to Central Order System
  await issuePos(acquirererBank, centralOrderSystem);

  // register Bank statistics
  await registerBankStatistics(issuerBanks, [acquirererBank], [centralOrderSystem]);

  // collect and write bank monitor registered statistics
  await doBankMonitorWrite();

  // initialize Project Bank Customers with Cards
  let bankCustomers = await initializeCustomers(issuerBanks);
  // enqueued Customers count
  let enqueuedCustomers = 0;

  // enqueue Customers
  let enqueueInterval = setInterval(() => {
    if (enqueuedCustomers === CUSTOMERS_NUMBER) { // no more Customers to add to queue
      console.log("No more customers to add to queue.");
      clearInterval(enqueueInterval);
    } else {
      // add Customer to queue
      const newCustomer = bankCustomers[enqueuedCustomers];
      const enqueueCustomerResult = customerQueue.enqueue(newCustomer);

      if (enqueueCustomerResult) {  // Customer successfuly added to queue; increment counter
        enqueuedCustomers += 1;
      }
    }
  }, NEW_CUSTOMER_INTERVAL);

  // serve Customers
  setInterval(async () => {
    customerQueue.revalidateQueue();
    if (!customerQueue.isEmpty()) {
      customerOperatorPool.getCustomerOperatorToServe(customerQueue, centralOrderSystem);
    }
  }, NEW_INTERACTION_INTERVAL);

  // get Transfond instance
  const transfond = Transfond.getInstance();

  // Transfond runs EOD flow
  setInterval(() => {
    transfond.runEODFlow();
  }, EOD);
}

(async () => {
  await start();
})();
