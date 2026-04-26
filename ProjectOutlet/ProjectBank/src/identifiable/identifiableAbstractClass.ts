import { v4 as uuidv4, validate as isValidUUID } from 'uuid';


/**
 * Identifiable abstract base class for classes that have an 'id' identifier.
 */
export abstract class Identifiable {
    private id: string;

    constructor(id?: string) {
        if (id && isValidUUID(id)) {
            this.id = id;
        }
        this.id = id ?? uuidv4();
    }

    public getId(): string {
        return this.id;
    }
}