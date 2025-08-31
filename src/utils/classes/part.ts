import { ClientSession } from 'mongoose';

export abstract class Part {
    public id: string;
    public name: string;
    public quantityInStock: number;
    public type: 'RAW' | 'ASSEMBLED';

    constructor(id: string, name: string, quantityInStock: number, type: 'RAW' | 'ASSEMBLED') {
        this.id = id;
        this.name = name;
        this.quantityInStock = quantityInStock;
        this.type = type;
    }

    // ❗ Add the session argument here
    public abstract addQuantity(quantity: number, session: ClientSession): Promise<void>;
}