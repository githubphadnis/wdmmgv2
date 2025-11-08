// packages/3_modules/receipt-scanner/services/scanService.js

// TODO: You will need to import your actual OCR/AI service implementations
// For now, we import the classes we defined in the plan
import { OcrService } from '../../../2_core/infrastructure/external/OcrService.js';
import { AiParsingService } from '../../../2_core/infrastructure/external/AiParsingService.js';

export class ScanService {
    constructor(ocrService, aiParsingService) {
        // These services are "injected" (passed in)
        this.ocrService = ocrService || new OcrService();
        this.aiService = aiParsingService || new AiParsingService();
    }

    /**
     * Takes an image buffer, processes it, and returns structured data.
     */
    async processReceiptImage(imageBuffer, mimetype) {
        const base64Image = imageBuffer.toString('base64');
        console.log('Extracting text with OCR...');
        
        const ocrText = await this.ocrService.extractText(base64Image);
        if (!ocrText) {
            throw new Error('No text extracted from the image by OCR.');
        }
        
        console.log('Sending extracted text to AI for parsing...');
        // We assume the AI service returns data in the format the frontend expects
        let receiptData = await this.aiService.parseReceipt(ocrText);

        // --- (Your data cleanup logic from app.js) ---
        if (receiptData.items && Array.isArray(receiptData.items)) {
            receiptData.items = receiptData.items.map(item => {
                let parsedQuantity = parseFloat(item.quantity);
                let parsedPrice = parseFloat(item.price);

                return {
                    name: item.name || null,
                    quantity: isNaN(parsedQuantity) ? null : parsedQuantity,
                    price: isNaN(parsedPrice) ? null : parsedPrice
                };
            });
        }
        // --- (End cleanup logic) ---
        
        return {
            parsedData: receiptData,
            rawOcrText: ocrText,
            originalImageMimetype: mimetype,
            originalImageBase64: base64Image
        };
    }
} 
