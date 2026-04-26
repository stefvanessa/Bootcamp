// /* eslint-disable @typescript-eslint/no-magic-numbers */
// import { Wallet } from '../bzl';
// // import { DEFAULT_WALLET_CURRENCY, INITIAL_OUTLET_BALANCE } from './config';
// import { WalletHolder } from './types';
// import { v4 as uuidv4 } from 'uuid';

// function initOutletWallet(): Wallet {
//   const OutletHolder: WalletHolder = {
//     holderID: uuidv4(),
//     holderName: 'Outlet',
//   };

//   const OutletBalance = new Map([['coin', 1000]]);
//   return new Wallet(OutletHolder, OutletBalance);
// }

// export const OutletWallet = initOutletWallet();
import { Order } from '../bzl/Order';
import { Wallet } from '../bzl/Wallet';
import { WalletHolder } from './types';
import { v4 as uuidv4 } from 'uuid';

export const OutletHolder: WalletHolder = {
  holderID: uuidv4(),
  holderName: 'Outlet',
};
export const DefaultOutletBalance = 0;
export const OutletBalance = new Map([['coin', DefaultOutletBalance]]);

export const OutletWallet = new Wallet(OutletHolder, OutletBalance);

export const DefaultOrder = new Order('');
