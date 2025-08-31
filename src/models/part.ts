import mongoose, { Schema, Document } from 'mongoose';

export const PartSchema = new Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['RAW', 'ASSEMBLED'] },
    quantityInStock: { type: Number, required: true, default: 0 },
}, { discriminatorKey: 'type' });

export interface IPart extends Document {
    id: string;
    name: string;
    type: 'RAW' | 'ASSEMBLED';
    quantityInStock: number;
}

export interface IAssembledPart extends IPart {
    parts: { id: string; quantity: number }[];
}

// Base model
export const PartModel = mongoose.model<IPart>('Part', PartSchema);

// Discriminator for assembled parts
export const AssembledPartModel = PartModel.discriminator<IAssembledPart>(
    'ASSEMBLED',
    new Schema({
        parts: [
            {
                id: { type: String, required: true },
                quantity: { type: Number, required: true }
            }
        ]
    })
);
