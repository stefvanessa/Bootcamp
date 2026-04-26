import { CARD_TYPE_STANDARD, CARD_TYPE_PREMIUM } from "../const";
import { CardConstructorInfo, CardType } from "../types";
import { PremiumCard } from "./premiumCard";
import { StandardCard } from "./standardCard";


/**
 * Card factory Singleton class used to create Cards.
 */
export class CardFactory {
    static instance: CardFactory;

    private constructor() { }

    /**
     * Creates instance of singleton CardFactory class.
     */
    private static createInstance(): void {
        CardFactory.instance = new CardFactory();
    }

    /**
     * Gets the singleton CardFactory class instance.
     */
    public static getInstance(): CardFactory {
        if (!CardFactory.instance) {
            this.createInstance();
        }
        
        return CardFactory.instance;
    }

    /**
     * Method to create a card based on a Card type.
     * 
     * @param cardType - Type of Card (STANDARD or PREMIUM).
     * @param cardInfo - Card info.
     */
    public createCard(cardType: CardType, cardInfo: CardConstructorInfo) {
        switch (cardType) {
            case CARD_TYPE_STANDARD:
                return new StandardCard(cardInfo);
            case CARD_TYPE_PREMIUM:
                return new PremiumCard(cardInfo);
        }
    }
}