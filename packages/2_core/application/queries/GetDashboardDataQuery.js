// packages/2_core/application/queries/GetDashboardDataQuery.js
import dbPool from '../../infrastructure/persistence/database.js';

// The Query object (a data container)
export class GetDashboardDataQuery {
    constructor(userId, limit = 5) {
        this.userId = userId;
        this.limit = limit;
    }
}

// The Query Handler (the logic)
export class GetDashboardDataQueryHandler {
    
    async execute(query) {
        const { userId, limit } = query;
        
        // Logic from your old 'getLastReceipts' service
        const receiptsQuery = `
            SELECT id, store_name, purchase_date, total_amount, currency
            FROM receipts
            WHERE user_id = $1
            ORDER BY purchase_date DESC
            LIMIT $2;
        `;
        const receiptsResult = await dbPool.query(receiptsQuery, [userId, limit]);
        
        // Logic from your old 'getMonthlyTotal' service
        const totalQuery = `
            SELECT currency, SUM(total_amount) as total
            FROM receipts
            WHERE user_id = $1 AND purchase_date >= date_trunc('month', CURRENT_DATE)
            GROUP BY currency;
        `;
        const totalResult = await dbPool.query(totalQuery, [userId]);

        return {
            lastReceipts: receiptsResult.rows,
            monthlyTotal: totalResult.rows // Returns an array, e.g., [{currency: 'EUR', total: 120.50}]
        };
    }
} 
