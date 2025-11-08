// packages/web-client/src/app.js
import { initStore } from './state/Store.js';
import { initUiService } from './core/UiService.js';
import { initApiService } from './core/ApiService.js';

// Import all module initializers using absolute paths
import { initDashboard } from '/3_modules/dashboard/ui/index.js';
import { initScanner } from '/3_modules/receipt-scanner/ui/index.js';
import { initManualEntry } from '/3_modules/manual-entry/ui/index.js';
import { initAnalytics } from '/3_modules/expense-analytics/ui/index.js';

// Run the app initialization
document.addEventListener('DOMContentLoaded', () => {
    // (Rest of the file is the same)
    initStore();
    initUiService(); 
    initApiService();
    
    initDashboard();
    initScanner();
    initManualEntry();
    initAnalytics();
    
    console.log('✅ WDMMGV2 Web Client Initialized.');
    
    window.WDMMG = {
        store: window.store,
        api: window.api,
        ui: window.ui
    };
});