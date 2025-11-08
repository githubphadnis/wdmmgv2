// packages/3_modules/expense-analytics/api/controllers/analyticsController.js
import { GetAnalyticsQuery, GetAnalyticsQueryHandler } from '../../../../2_core/application/queries/GetAnalyticsQuery.js';

// In a real app, this handler would be "injected"
const queryHandler = new GetAnalyticsQueryHandler();

export const getAnalyticsController = async (req, res) => {
    try {
        // TODO: Replace this with real user ID from auth middleware
        const adminUserId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'; 
        
        const query = new GetAnalyticsQuery(adminUserId);
        const data = await queryHandler.execute(query);
        
        res.status(200).json(data); // Send the raw array
        
    } catch (error) {
        console.error('Error fetching analytics data:', error);
        res.status(500).json({ message: 'Failed to fetch analytics data.', error: error.message });
    }
};