// packages/2_core/infrastructure/external/AiParsingService.js

// This is a MOCK service.
// Replace this with your actual call to OpenAI, Claude, etc.
export class AiParsingService {
    async parseReceipt(ocrText) {
        console.log('--- MOCK AI SERVICE ---');
        console.log('Received OCR text, pretending to parse...');
        // Simulate a network delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Return mock data
        const mockData = {
            store_name: "SUPER-MART",
            purchase_date: "2025-11-08",
            total: 7.50,
            currency: "EUR",
            items: [
                { name: "ITEM 1 (Milk)", quantity: 1, price: 3.50 },
                { name: "ITEM 2 (Bread)", quantity: 2, price: 2.00 }
            ]
        };
        console.log('--- MOCK AI PARSING COMPLETE ---');
        return mockData;
    }
} 
