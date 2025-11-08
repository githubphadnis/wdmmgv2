// packages/web-client/src/app.js
import { initStore } from './state/Store.js';
import { initUiService } from './core/UiService.js';
import { initApiService } from './core/ApiService.js';

// Import all module initializers
import { initDashboard } from '../../3_modules/dashboard/ui/index.js';
import { initScanner } from '../../3_modules/receipt-scanner/ui/index.js';
import { initManualEntry } from '../../3_modules/manual-entry/ui/index.js';
import { initAnalytics } from '../../3_modules/expense-analytics/ui/index.js';

// Run the app initialization
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Init core services and state first
    initStore();
    initUiService(); // Must be before modules that use it
    initApiService();
    
    // 2. Init all feature modules
    // Each module will find its DOM elements and add its listeners
    initDashboard();
    initScanner();
    initManualEntry();
    initAnalytics();
    
    console.log('✅ WDMMGV2 Web Client Initialized.');
    
    // Access the core services from the console for debugging
    window.WDMMG = {
        store: window.store,
        api: window.api,
        ui: window.ui
    };
}); 
