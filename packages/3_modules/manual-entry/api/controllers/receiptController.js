// packages/3_modules/manual-entry/api/controllers/receiptController.js
import { CreateReceiptCommand, CreateReceiptCommandHandler } from '../../../../2_core/application/commands/CreateReceiptCommand.js';
import { ReceiptRepository } from '../../../../2_core/infrastructure/persistence/ReceiptRepository.js';
import { eventBus } from '../../../../1_shared/events/EventBus.js';

// --- Mock Dependency Injection (for now) ---
const receiptRepo = new ReceiptRepository();
const commandHandler = new CreateReceiptCommandHandler(receiptRepo, eventBus);
// --- End Mock DI ---

export const createReceiptController = async (req, res) => {
    try {
        // 1. Create the command from the request body
        const command = new CreateReceiptCommand(req.body);
        
        // 2. Execute the command
        const result = await commandHandler.execute(command);
        
        // 3. Send the successful response
        res.status(200).json({ message: 'Receipt data saved successfully!', ...result });
        
    } catch (error) {
        console.error('Failed to save receipt:', error);
        // Check if it's a validation error (400) or server error (500)
        res.status(error.message.startsWith('Missing required') ? 400 : 500)
           .json({ message: error.message });
    }
};