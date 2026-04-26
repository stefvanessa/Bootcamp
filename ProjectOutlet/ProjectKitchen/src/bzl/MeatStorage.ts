import { IngredientType } from '../types/types';
import { IngredientVariations, StorageVariations } from '../enums/enums';
import { BaseStorage } from './BaseStorage';
import { IStorage } from '../interfaces/interfaces';

export class MeatStorage extends BaseStorage implements IStorage {
    constructor() {
        super(StorageVariations.meat);
    }

    addEntry(ingredient: IngredientType): boolean {
        return super.addEntry(ingredient, IngredientVariations.meat);
    }

    takeFromStorage(name: string, quantity: number): Promise<void> {
        return super.takeFromStorage(name, quantity, StorageVariations.meat)
    }

    refill(): Promise<boolean> {
        return super.refill(StorageVariations.meat);
    }
}