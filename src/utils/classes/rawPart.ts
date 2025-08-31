import { Part } from './part';
import { PartModel } from '../../models/part';
import { ClientSession } from 'mongoose';

export class RawPart extends Part {
    constructor(id: string, name: string, quantityInStock: number) {
        super(id, name, quantityInStock, 'RAW');
    }

    public async addQuantity(quantity: number, session: ClientSession): Promise<void> {
        this.quantityInStock += quantity;
        await PartModel.findByIdAndUpdate(this.id, { $inc: { quantityInStock: quantity } }).session(session).exec();
    }
}