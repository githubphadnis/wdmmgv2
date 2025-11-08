// packages/2_core/application/queries/GetAnalyticsQuery.js
import dbPool from '../../infrastructure/persistence/database.js';

// The Query object (a data container)
export class GetAnalyticsQuery {
    constructor(userId) {
        this.userId = userId;
    }
}

// The Query Handler (the logic)
export class GetAnalyticsQueryHandler {
    
    async execute(query) {
        const { userId } = query;
        
        // This is a placeholder query. In a real app, you'd join with
        // a 'categories' table or use a 'category' column on 'receipt_items'.
        // For now, we'll assume a simple structure.
        const analyticsQuery = `
            SELECT 
                COALESCE(i.category, 'Uncategorized') as category, 
                r.currency, 
                SUM(i.total_price) as total
            FROM 
                receipt_items i
            JOIN 
                receipts r ON i.receipt_id = r.id
            WHERE 
                r.user_id = $1
            GROUP BY 
                COALESCE(i.category, 'Uncategorized'), r.currency
            ORDER BY 
                total DESC;
        `;
        
        // NOTE: This query assumes you have a 'category' column on 'receipt_items'.
        // If not, this query will fail and need to be adjusted.
        
        try {
            const result = await dbPool.query(analyticsQuery, [userId]);
            return result.rows; // e.g., [{category: 'Groceries', currency: 'EUR', total: '450.75'}, ...]
        } catch (e) {
            console.error("Analytics query failed. Your database schema might be missing a 'category' column on 'receipt_items'.", e.message);
            // Return empty data so the frontend doesn't break
            return []; 
        }
    }
}