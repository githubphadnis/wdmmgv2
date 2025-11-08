// packages/3_modules/manual-entry/api/routes.js
import { Router } from 'express';
import { createReceiptController } from './controllers/receiptController.js';

const router = Router();

/**
 * @route POST /api/receipts
 * @desc Saves a new receipt (from manual entry OR scanned review)
 */
router.post('/', createReceiptController);

export default router;