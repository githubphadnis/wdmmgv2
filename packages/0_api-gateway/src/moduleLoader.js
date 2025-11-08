// packages/0_api-gateway/src/moduleLoader.js
import receiptScannerRoutes from '../../3_modules/receipt-scanner/api/routes.js';
import dashboardRoutes from '../../3_modules/dashboard/api/routes.js';
import manualEntryRoutes from '../../3_modules/manual-entry/api/routes.js';
import analyticsRoutes from '../../3_modules/expense-analytics/api/routes.js';

export const loadApiModules = (app) => {
    console.log('Loading API modules...');
    
    // 1. Receipt Scanner (POST /api/scan/receipt)
    app.use('/api/scan', receiptScannerRoutes);
    console.log('  -> Module "ReceiptScanner" loaded at /api/scan');

    // 2. Expense Analytics (GET /api/analytics/by-category)
    app.use('/api/analytics', analyticsRoutes);
    console.log('  -> Module "ExpenseAnalytics" loaded at /api/analytics');

    // 3. Manual Entry & Saving (POST /api/receipts)
    app.use('/api/receipts', manualEntryRoutes);
    console.log('  -> Module "ManualEntry" loaded at /api/receipts');

    // 4. Dashboard (GET /api/dashboard/data)
    app.use('/api/dashboard', dashboardRoutes);
    console.log('  -> Module "Dashboard" loaded at /api/dashboard');
    
    console.log('All modules loaded.');
};