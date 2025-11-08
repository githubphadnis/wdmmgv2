 // packages/3_modules/dashboard/api/controllers/dashboardController.js
import { GetDashboardDataQuery, GetDashboardDataQueryHandler } from '../../../../2_core/application/queries/GetDashboardDataQuery.js';

// In a real app, this handler would be "injected" (passed in)
const queryHandler = new GetDashboardDataQueryHandler();

export const getDashboardDataController = async (req, res) => {
    try {
        // TODO: Replace this with real user ID from auth middleware
        const adminUserId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'; 
        
        const query = new GetDashboardDataQuery(adminUserId, 5);
        const data = await queryHandler.execute(query);
        
        res.status(200).json({
            ...data,
            message: 'Dashboard data fetched successfully.'
        });
        
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ message: 'Failed to fetch dashboard data.', error: error.message });
    }
};
