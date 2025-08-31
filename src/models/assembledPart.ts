import { IPart, PartModel } from './part';
import mongoose, { Schema } from 'mongoose';

const AssembledPartSchema = new Schema({
    parts: [
        {
            id: { type: String, required: true },
            quantity: { type: Number, required: true },
        }
    ],
});

export interface IAssembledPart extends IPart {
    parts: { id: string; quantity: number; }[];
}


export const AssembledPartModel = (PartModel.discriminators && PartModel.discriminators['ASSEMBLED']) ? PartModel.discriminators['ASSEMBLED'] as mongoose.Model<IAssembledPart> : PartModel.discriminator<IAssembledPart>('ASSEMBLED', AssembledPartSchema);
