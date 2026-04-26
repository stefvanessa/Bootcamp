console.log = function () { }
import { test, expect, describe, beforeAll, afterEach, jest } from '@jest/globals';
import { PointOfSale } from '../src/pointOfSale';
import { initializeGlobalBanksMaps } from '../src/scripts';
import { Card, CardFactory } from '../src/card';
import { defaultCardConstructorInfo, defaultCardInfo, ERR_POS_BUSY, CARD_TYPE_PREMIUM, BANK_ACQUIRERER, bankDAcquirererInfo, EMPTY_STRING } from '../src/const';
import { Transaction } from '../src/transaction';
import { PointOfSaleStatuses } from '../src/enums';
import { AcquirererBank, BankFactory } from '../src/bank';
import { Outlet } from '../src/mocks';

let pos: PointOfSale;

let cardFactory: CardFactory;
let card: Card;
let bankAAcquirererBank: AcquirererBank;
let bankFactory: BankFactory;
let outletBankA: Outlet;

beforeAll(async () => {
    initializeGlobalBanksMaps();

    bankFactory = BankFactory.getInstance();
    bankAAcquirererBank = (await bankFactory.createBank(BANK_ACQUIRERER, bankDAcquirererInfo) as AcquirererBank);
    // pos = new PointOfSale();
    outletBankA = new Outlet(EMPTY_STRING);

    await bankAAcquirererBank.createPoSAccount(outletBankA);
    pos = outletBankA.getPoS();

    cardFactory = CardFactory.getInstance();
    card = cardFactory.createCard(CARD_TYPE_PREMIUM, defaultCardConstructorInfo);
})

describe('Point of Sale ', () => {
    test('creates Transaction with encrypted Card and PoS data', () => {
        const transaction = pos.startPayment(card, 50);

        expect(transaction).not.toBe(undefined);
        expect(transaction instanceof Transaction).toBe(true);
    });

    test('doesn\'t encrypt Transaction if Customer pays while PoS in progress', () => {
        // mock PoS busy
        jest.replaceProperty(pos as any, 'status', PointOfSaleStatuses.inProgress);

        expect(() => { pos.startPayment(card, 50); }).toThrow(ERR_POS_BUSY);
    });
});