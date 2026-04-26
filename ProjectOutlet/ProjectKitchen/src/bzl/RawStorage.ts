import { IngredientType } from '../types/types';
import { IngredientVariations, StorageVariations } from '../enums/enums';
import { BaseStorage } from './BaseStorage';
import { IStorage } from '../interfaces/interfaces';

export class RawStorage extends BaseStorage implements IStorage {
    constructor() {
        super(StorageVariations.raw);
    }

    addEntry(ingredient: IngredientType): boolean {
        return super.addEntry(ingredient, IngredientVariations.raw);
    }

    takeFromStorage(name: string, quantity: number): Promise<void> {
        return super.takeFromStorage(name, quantity, StorageVariations.raw);

    }

    refill(): Promise<boolean> {
        return super.refill(StorageVariations.raw);
    }
}
