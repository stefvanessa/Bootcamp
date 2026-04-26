import { AcquirererBank, IssuerBank } from "../../bank";
import { MixedTypeBank } from "../../bank/mixedTypeBank";
import { consoleLogYellow, CARD_TYPE_STANDARD, CARD_TYPE_PREMIUM, consoleLogRed } from "../../const";
import { BankCustomer } from "../../customer";
import { createBankCMixedTypeBank, createBankAIssuerBank, createBankBIssuerBank, getRandomNumber } from "../../helpers";
import { createPoSAccount } from "../../helpers/acquirererBank";
import { createCardAccount } from "../../helpers/issuerBank";
import { createOutlet } from "../../helpers/outlet";
import { Outlet } from "../../mocks";
import { Transfond } from "../../transfond";
import { CardType } from "../../types";
import { MONITOR_ENABLED } from "./config";

/**
 * Creates two issuer banks, and one mixed type bank with an issuer instance and an acquirerer instance.
 * 
 * @returns An object containing the three total issuer banks, and one acquirerer bank.
 */
export async function initializeBanks(): Promise<{ issuerBanks: IssuerBank[], acquirererBank: AcquirererBank }> {
    console.log(consoleLogYellow, "Initializing Banks ...");
    console.log("\n");

    // create two issuer banks
    const bankAIssuerBank: IssuerBank = await createBankAIssuerBank();
    const bankBIssuerBank: IssuerBank = await createBankBIssuerBank();

    // create one mixed type bank and get its Acquirerer and Issuer instances
    const bankCMixedTypeBank: MixedTypeBank = await createBankCMixedTypeBank();

    const bankCIssuerBank: IssuerBank = bankCMixedTypeBank.getIssuerInstance();
    const bankCAcquirererBank: AcquirererBank = bankCMixedTypeBank.getAcquirererInstance();
    console.log("\n");

    const issuerBanks = [bankAIssuerBank, bankBIssuerBank, bankCIssuerBank];

    return {
        issuerBanks,
        acquirererBank: bankCAcquirererBank
    };
}

/**
 * Issues a PoS to an Outlet.
 * 
 * @param acquirererBank - Acquirerer Bank which issues the PoS to the Outlet.
 * @param outlet - Outlet to issue PoS to.
 */
export async function issuePos(acquirererBank: AcquirererBank, outlet: Outlet) {
    try {
        await createPoSAccount(acquirererBank, outlet);
    } catch (e) {
        console.log(consoleLogRed, (e as Error).message);
    }
}

/**
 * Issues a Card to a Customer.
 * 
 * @param issuerBank - Issuer Bank which issues the Card to the Customer.
 * @param customer - Customer to issue Card to.
 */
export async function issueCard(issuerBank: IssuerBank, customer: BankCustomer) {
    const cardTypes: CardType[] = [CARD_TYPE_STANDARD, CARD_TYPE_PREMIUM];
    // randomize activating the Card
    const activateCard = getRandomNumber(0, 5) === 0 ? false : true;

    await createCardAccount(issuerBank, customer, cardTypes[Math.floor(Math.random() * cardTypes.length)]!, activateCard);
}

/**
 * Registers statistics methods of Issuer and Acquirerer Banks, Central Order Systems and Transfond.
 */
export async function registerBankStatistics(issuerBanks: IssuerBank[], acquirererBanks: AcquirererBank[], outlets: Outlet[]): Promise<void> {
    // register monitor methods if monitor flag is enabled
    if (MONITOR_ENABLED) {
        // register issuer banks statistics methods
        for (const issuerBank of issuerBanks) {
            issuerBank.registerClassStatistics();
        }
        // register acquirerer banks statistics methods
        for (const acquirererBank of acquirererBanks) {
            acquirererBank.registerClassStatistics();
        }
        // register outlets statistics methods
        for (const outlet of outlets) {
            outlet.registerClassStatistics();
        }
        // register transfond statistics methods
        const transfond = Transfond.getInstance();
        transfond.registerClassStatistics();
    }
}

/**
 * Creates an Outlet and issues a PoS to it.
 * 
 * @param acquirererBank - Acquirerer Bank that issues the PoS to the created Outlet.
 * 
 * @returns Promise with the created Outlet with a PoS issued.
 */
export async function initializeOutlet(acquirererBank: AcquirererBank): Promise<Outlet> {
    // create Outlet
    const outlet = createOutlet("Outlet");
    try {
        console.log("\n");

        // issue PoS to Outlet
        await createPoSAccount(acquirererBank, outlet);

        return outlet;
    }
    catch (e) {
        console.log(consoleLogRed, (e as Error).message);
    } finally {
        return outlet;
    }
}