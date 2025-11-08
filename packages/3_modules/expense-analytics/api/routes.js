// packages/3_modules/expense-analytics/api/routes.js
import { Router } from 'express';
import { getAnalyticsController } from './controllers/analyticsController.js';

const router = Router();

/**
 * @route GET /api/analytics/by-category
 * @desc Fetches spending totals grouped by category and currency
 * @access Public (for now)
 */
router.get(
    '/by-category', 
    getAnalyticsController
);

export default router;