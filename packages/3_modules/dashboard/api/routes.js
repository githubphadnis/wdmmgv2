// packages/3_modules/dashboard/api/routes.js
import { Router } from 'express';
import { getDashboardDataController } from './controllers/dashboardController.js';

const router = Router();

/**
 * @route GET /api/dashboard/data
 * @desc Fetches dashboard data (monthly total, last receipts)
 */
router.get('/data', getDashboardDataController);

export default router;