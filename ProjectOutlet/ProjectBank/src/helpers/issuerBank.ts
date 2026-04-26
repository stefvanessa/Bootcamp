import { IssuerBank } from "../bank";
import { defaultCardConstructorInfo } from "../const";
import { BankCustomer } from "../customer";
import { CardAccountInfo, CardConstructorInfo, CardType } from "../types";

/**
 *  A given Issuer Bank creates a Card Account for a given Customer.
 */
export async function createCardAccount(issuerBank: IssuerBank, customer: BankCustomer, cardType: CardType, activate: boolean = true) {
    const cardInfo: CardConstructorInfo = defaultCardConstructorInfo;
    const cardAccountInfo: CardAccountInfo = {
        customer: customer,
        cardType: cardType,
        cardInfo: cardInfo
    };

    await issuerBank.createCardAccount(cardAccountInfo, activate);
    console.log("[>] Issuer Bank " + issuerBank.getName() + " created new " + cardType + " Card Account for Customer " + customer.getName() + ".");
}