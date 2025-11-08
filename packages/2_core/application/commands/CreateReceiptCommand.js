// packages/2_core/infrastructure/persistence/ReceiptRepository.js
import dbPool from './database.js';

export class ReceiptRepository {

    /**
     * Saves a complete receipt (header and items) in a transaction.
     * @param {object} receipt - The complete receipt domain object.
     * @returns {string} The ID of the newly created receipt.
     */
    async save(receipt) {
        const { userId, storeName, purchaseDate, total, currency, rawOcrText, items } = receipt;
        const client = await dbPool.connect();

        try {
            await client.query('BEGIN');

            const receiptInsertQuery = `
                INSERT INTO receipts (user_id, store_name, purchase_date, total_amount, currency, raw_ocr_text)
                VALUES ($1, $2, $3, $4, $5, $6) RETURNING id;
            `;
            const receiptResult = await client.query(receiptInsertQuery, [
                userId, storeName, purchaseDate, total, currency, rawOcrText
            ]);
            const receiptId = receiptResult.rows[0].id;

            // Insert all items
            if (items && Array.isArray(items)) {
                for (const item of items) {
                    const itemInsertQuery = `
                        INSERT INTO receipt_items (receipt_id, item_name, quantity, price_per_item, total_price)
                        VALUES ($1, $2, $3, $4, $5);
                    `;
                    await client.query(itemInsertQuery, [
                        receiptId,
                        item.name,
                        item.quantity,
                        item.price,
                        item.totalPrice // We expect this to be pre-calculated
                    ]);
                }
            }

            await client.query('COMMIT');
            console.log(`✅ Receipt saved. ID: ${receiptId}, Currency: ${currency}`);
            return receiptId; // Success

        } catch (dbError) {
            await client.query('ROLLBACK');
            console.error('❌ Database saving failed (ROLLBACK):', dbError);
            throw new Error(`Failed to save finalized receipt data: ${dbError.message}`);
        } finally {
            client.release();
        }
    }

    // ... (Other methods like findById, findByUser, etc. would go here) ...
} 
