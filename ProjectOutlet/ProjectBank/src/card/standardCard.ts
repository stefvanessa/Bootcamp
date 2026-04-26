import { CARD_TYPE_STANDARD } from "../const";
import { CardConstructorInfo } from "../types";
import { Card } from "./cardAbstractClass";

/**
 * Card of type STANDARD.
 * Card type indicates max transfer allowed per transaction.
 */
export class StandardCard extends Card {
    constructor(cardInfo: CardConstructorInfo) {
        super(cardInfo);

        this.setCardType(CARD_TYPE_STANDARD);
    }
}