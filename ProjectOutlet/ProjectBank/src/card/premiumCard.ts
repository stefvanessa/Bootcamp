import { CARD_TYPE_PREMIUM } from "../const";
import { CardConstructorInfo } from "../types";
import { Card } from "./cardAbstractClass";

/**
 * Card of type PREMIUM.
 * Card type indicates max transfer allowed per transaction.
 */
export class PremiumCard extends Card {
    constructor(cardInfo: CardConstructorInfo) {
        super(cardInfo);

        this.setCardType(CARD_TYPE_PREMIUM);
    }
}