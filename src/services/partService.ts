import { PartModel, IPart, IAssembledPart } from '../models/part';
import { AssembledPartModel } from '../models/assembledPart';
import mongoose from 'mongoose';
import { AssembledPart } from '../utils/classes/assembledPart';

export class PartService {

    public async createPart(name: string, type: 'RAW' | 'ASSEMBLED', parts?: { id: string, quantity: number }[]): Promise<IPart | IAssembledPart> {
        const count = await PartModel.countDocuments({ name });
        const newId = `${name.toLowerCase()}-${count + 1}`;

        const newPart = type === 'RAW' ? new PartModel({ id: newId, name, type, quantityInStock: 0 }) : new AssembledPartModel({ id: newId, name, type, quantityInStock: 0, parts });

        return newPart.save();
    }


    public async addParts(id: string, quantity: number): Promise<void> {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const part = await PartModel.findOne({ id }).session(session);
            if (!part) {
                throw new Error('Part not found');
            }

            if (part.type === 'ASSEMBLED') {
                const assembledPart = await AssembledPartModel.findOne({ id }).session(session).exec();
                if (!assembledPart) {
                    throw new Error('Assembled part not found with discriminator.');
                }
                const partClass = new AssembledPart(assembledPart);
                await partClass.addQuantity(quantity, session);
            } else {
                // RAW part
                part.quantityInStock += quantity;
                await part.save({ session });
            }
            await session.commitTransaction();
            session.endSession();
        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }

    private async validateAssembledPart(newPartId: string, parts: { id: string, quantity: number }[]): Promise<void> {
        const constituentPartIds = parts.map(p => p.id);
        const uniqueIds = [...new Set(constituentPartIds)];

        const existingParts = await PartModel.find({ id: { $in: uniqueIds } });
        const existingPartIds = existingParts.map(p => p.id);
        const missingParts = uniqueIds.filter(id => !existingPartIds.includes(id));

        if (missingParts.length > 0) {
            throw new Error(`The following constituent parts do not exist: ${missingParts.join(', ')}`);
        }

        const path = new Set<string>();
        path.add(newPartId);

        for (const part of parts) {
            if (await this.checkDependencyPath(part.id, path)) {
                throw new Error(`Circular dependency detected involving part '${part.id}'`);
            }
        }
    }

    private async checkDependencyPath(partId: string, path: Set<string>): Promise<boolean> {
        if (path.has(partId)) {
            return true;
        }
        path.add(partId);
        const assembledPart = await AssembledPartModel.findOne({ id: partId });
        if (assembledPart) {
            for (const requiredPart of assembledPart.parts) {
                if (await this.checkDependencyPath(requiredPart.id, path)) {
                    return true;
                }
            }
        }
        path.delete(partId);
        return false;
    }
}