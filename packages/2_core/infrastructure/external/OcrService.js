// packages/2_core/infrastructure/external/OcrService.js

// This is a MOCK service.
// Replace this with your actual call to Google Vision, Tesseract, etc.
export class OcrService {
    async extractText(base64Image) {
        console.log('--- MOCK OCR SERVICE ---');
        console.log('Recevied image, pretending to process...');
        // Simulate a network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Return mock data
        const mockText = `
            SUPER-MART
            123 FAKE ST.
            
            ITEM 1 (Milk)     1   3.50
            ITEM 2 (Bread)    2   2.00
            
            TOTAL: 7.50
        `;
        console.log('--- MOCK OCR COMPLETE ---');
        return mockText;
    }
} 
