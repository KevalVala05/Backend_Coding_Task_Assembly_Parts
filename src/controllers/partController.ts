import { Request, Response } from 'express';
import { PartService } from '../services/partService';
import { IAssembledPart, IPart } from '../models/part';
import { PART_TYPES } from '../utils/constant/constant';

const partService = new PartService();

type PartResponse = | { id: string; name: string; type: 'RAW' } | { id: string; name: string; type: 'ASSEMBLED'; parts: { id: string; quantity: number }[] };

/**
 * @description Endpoint to create a part
 * @path POST /part
 * @body {name: string, type: 'RAW'|'ASSEMBLED', parts?: {id: string, quantity: number}[]} - The part to be created
 * @returns {id: string, name: string, type: 'RAW'|'ASSEMBLED', parts?: {id: string, quantity: number}[]} - The created part
 */
export const createPart = async (req: Request, res: Response) => {
    try {
        const { name, type, parts } = req.body;
        if (!name || !type) {
            return res.status(400).json({ message: 'Name and type are required.' });
        }

        const newPart: IPart = await partService.createPart(name, type, parts);
        let formattedResponse: PartResponse;

        // Format the response for an assembled part
        if (newPart.type === PART_TYPES.ASSEMBLED) {
            const assembledPart = newPart as IAssembledPart;
            formattedResponse = {
                id: assembledPart.id,
                name: assembledPart.name,
                type: PART_TYPES.ASSEMBLED,
                parts: assembledPart.parts.map(({ id, quantity }) => ({ id, quantity })),
            };
        }

        // Format the response for a raw part
         else {
            formattedResponse = {
                id: newPart.id,
                name: newPart.name,
                type: PART_TYPES.RAW,
            };
        }

        res.status(201).json(formattedResponse);
    } catch (error: unknown) {
        res.status(500).json({ message: (error as Error).message });
    }
};


/**
 * @description Endpoint to add a quantity of a part to the inventory
 * @path POST /part/:partId
 * @param {string} partId - The id of the part to add to the inventory
 * @param {number} quantity - The number of parts to add to the inventory
 * @returns {object} Response object with status and message
 */
export const addPartsToInventory = async (req: Request, res: Response) => {
    try {
        const { partId } = req.params;
        const { quantity } = req.body;
        // Basic validation for quantity
        if (typeof quantity !== 'number' || quantity <= 0) {
            return res.status(400).json({ message: 'Quantity must be a positive number.' });
        }

        await partService.addParts(partId, quantity);
        res.status(200).json({ status: 'SUCCESS' });
    } catch (error: unknown) {
        res.status(400).json({ status: 'FAILED', message: (error as Error).message });
    }
};