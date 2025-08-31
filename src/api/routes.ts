import { Router } from 'express';
import { createPart, addPartsToInventory } from '../controllers/partController';

const router = Router();

router.post('/part', createPart);
router.post('/part/:partId', addPartsToInventory);

export default router;