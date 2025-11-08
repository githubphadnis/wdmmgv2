// packages/3_modules/receipt-scanner/api/routes.js
import { Router } from 'express';
import { scanReceiptController } from './controllers/scanController.js';
import { uploadSingleImage } from '../../../0_api-gateway/src/middleware/fileUpload.js';

const router = Router();

/**
 * @route POST /api/scan/receipt
 * @desc Uploads a single receipt image, processes it with OCR/AI
 * @access Public (for now)
 */
router.post(
    '/receipt', 
    uploadSingleImage('receiptImage'), // Middleware handles the file upload
    scanReceiptController                 // Controller handles the logic
);

export default router; 
