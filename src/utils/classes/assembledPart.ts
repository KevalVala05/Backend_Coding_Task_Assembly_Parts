import { Part } from './part';
import { AssembledPartModel, IAssembledPart } from '../../models/assembledPart';
import { PartModel } from '../../models/part';
import { ClientSession } from 'mongoose';
import { PART_TYPES } from '../constant/constant';

export class AssembledPart extends Part {
    public requiredParts: { id: string, quantity: number }[];

    constructor(data: IAssembledPart) {
        super(data.id, data.name, data.quantityInStock, 'ASSEMBLED');
        this.requiredParts = data.parts;
    }

    // The addQuantity method must accept the session
    public async addQuantity(quantity: number, session: ClientSession): Promise<void> {
        await this.checkAndDeductParts(this.requiredParts, quantity, session);

        this.quantityInStock += quantity;
        await AssembledPartModel.findByIdAndUpdate(this.id, { $inc: { quantityInStock: quantity } }).session(session);
    }

    /**
     * Recursively checks and deducts the required constituent parts from the stock.
     * @param partsToDeduct - The constituent parts to deduct.
     * @param quantityFactor - The quantity multiplier for each part.
     * @param session - The mongoose client session.
     * @throws {Error} - If a required part is not found or if the quantity in stock is insufficient.
     */
    private async checkAndDeductParts(partsToDeduct: { id: string, quantity: number }[], quantityFactor: number, session: ClientSession): Promise<void> {
        for (const requiredPart of partsToDeduct) {
            const totalRequired = requiredPart.quantity * quantityFactor;

            const partInDb = await PartModel.findOne({ id: requiredPart.id }).session(session);

            if (!partInDb) {
                throw new Error(`Constituent part '${requiredPart.id}' not found.`);
            }

            if (partInDb.quantityInStock < totalRequired) {
                throw new Error(`Insufficient quantity for part '${requiredPart.id}'.`);
            }

            partInDb.quantityInStock -= totalRequired;
            await partInDb.save({ session });

            if (partInDb.type === PART_TYPES.ASSEMBLED) {
                const subAssembledPart = await AssembledPartModel.findOne({ id: requiredPart.id }).session(session);
                if (subAssembledPart) {
                    await this.checkAndDeductParts(subAssembledPart.parts, totalRequired, session);
                }
            }
        }
    }
}