// packages/0_api-gateway/src/moduleLoader.js
import receiptScannerRoutes from '../../3_modules/receipt-scanner/api/routes.js';
import dashboardRoutes from '../../3_modules/dashboard/api/routes.js'; // We need to create this
import manualEntryRoutes from '../../3_modules/manual-entry/api/routes.js'; // We need to create this
import analyticsRoutes from '../../3_modules/expense-analytics/api/routes.js';

// Define all your modules and their route files
const modules = [
    { name: 'ReceiptScanner', prefix: '/api/scan', router: receiptScannerRoutes },
    { name: 'ExpenseAnalytics', prefix: '/api/analytics', router: analyticsRoutes },
    // NOTE: We need to create route files for these modules too.
    // Let's assume they just export their controllers for now
    // { name: 'Dashboard', prefix: '/api/dashboard', router: dashboardRoutes },
    // { name: 'ManualEntry', prefix: '/api/receipts', router: manualEntryRoutes },
];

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
