// packages/3_modules/receipt-scanner/api/controllers/scanController.js
import { ScanService } from '../../services/scanService.js';

// In a real app, this service would be "injected"
const scanService = new ScanService();

export const scanReceiptController = async (req, res) => {
    try {
        const imageBuffer = req.file?.buffer;
        if (!imageBuffer) {
            return res.status(400).json({ message: 'No image file uploaded.' });
        }
        
        // Delegate all the hard work to the service
        const result = await scanService.processReceiptImage(imageBuffer, req.file.mimetype);
        
        // Return the structured data to the frontend
        res.status(200).json({
            message: 'Receipt processed by OCR/AI. Data ready for review.',
            ...result
        });
        
    } catch (error) {
        console.error('Error processing receipt in controller:', error);
        res.status(500).json({ 
            message: 'Failed to process receipt.', 
            error: error.message 
        });
    }
};