// packages/2_core/application/commands/CreateReceiptCommand.js
import { detectCurrencyFromText } from '../../../1_shared/utils/currencyDetector.js';
import { eventBus } from '../../../1_shared/events/EventBus.js'; // Corrected import

// The Command object is just a data container
export class CreateReceiptCommand {
    constructor(data) {
        // Data comes directly from the API request body
        this.data = data; 
    }
}

// The Handler contains all the business logic
export class CreateReceiptCommandHandler {
    constructor(receiptRepository) {
        this.receiptRepository = receiptRepository; // Injected
        this.eventBus = eventBus; // Use the singleton instance
    }

    async execute(command) {
        const { store_name, purchase_date, total, items, rawOcrText, userId, currency } = command.data;

        // --- 1. Validation (can be expanded) ---
        if (!userId || !store_name || !purchase_date || total === undefined) {
            throw new Error('Missing required receipt data: userId, store_name, purchase_date, and total are required.');
        }

        // --- 2. Business Logic & Data Transformation ---
        
        // Detect currency if not provided
        const detectedCurrency = (
            (typeof currency === 'string' && currency.trim().length > 0)
                ? currency
                : detectCurrencyFromText(rawOcrText)
        ).toUpperCase();

        const parsedTotal = parseFloat(total || 0);
        if (isNaN(parsedTotal)) {
            throw new Error(`Invalid total amount provided: ${total}`);
        }

        // Process items: parse numbers and calculate totals
        const processedItems = (items || []).map(item => {
            const qty = parseFloat(item.quantity ?? 0);
            const price = parseFloat(item.price ?? 0);
            const totalPrice = (isNaN(qty) || isNaN(price)) ? 0 : qty * price;
            
            return {
                name: item.name || null,
                quantity: isNaN(qty) ? 0 : qty,
                price: isNaN(price) ? 0 : price,
                totalPrice: isNaN(totalPrice) ? 0 : totalPrice
            };
        });

        // --- 3. Create Domain Object for Repository ---
        const receiptData = {
            userId,
            storeName: store_name,
            purchaseDate: new Date(purchase_date), // Ensure it's a Date object
            total: parsedTotal,
            currency: detectedCurrency,
            rawOcrText: rawOcrText || null,
            items: processedItems
        };
        
        // --- 4. Data Persistence ---
        const receiptId = await this.receiptRepository.save(receiptData);

        // --- 5. Emit Event (as per your plan) ---
        // Other modules (like analytics) can listen for this
        this.eventBus.emit('receipt.created', { 
            receiptId, 
            userId, 
            total: parsedTotal,
            currency: detectedCurrency 
        });

        return { receiptId, currency: detectedCurrency };
    }
}