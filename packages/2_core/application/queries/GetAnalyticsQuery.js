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
        
        try {
            const result = await dbPool.query(analyticsQuery, [userId]);
            return result.rows; 
        } catch (e) {
            console.error("Analytics query failed:", e.message);
            return []; 
        }
    }
}