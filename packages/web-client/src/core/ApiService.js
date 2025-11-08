// packages/web-client/src/core/ApiService.js
import { store } from '../state/Store.js';
import { ui } from './UiService.js'; // Import UI service for error handling

const API_BASE = '/api';

class ApiService {
    
    constructor() {
        console.log('ApiService initialized.');
    }

    // --- Receipt Scanning (POST /api/scan/receipt) ---
    async scanReceipt(formData) {
        return this._post(`${API_BASE}/scan/receipt`, formData, false); // Don't stringify FormData
    }

    // --- Manual Entry / Saving (POST /api/receipts) ---
    async saveReceipt(receiptData) {
        const { adminUserId } = store.getState();
        receiptData.userId = adminUserId; // Automatically add user ID
        
        // This endpoint needs to be created in the backend
        // Let's assume it's at /api/receipts
        return this._post(`${API_BASE}/receipts`, receiptData);
    }

    // --- Dashboard (GET /api/receipts/dashboard-data) ---
    async getDashboardData() {
        // This endpoint needs to be created in the backend
        // Let's assume it's at /api/dashboard/data
        return this._get(`${API_BASE}/dashboard/data`);
    }

    // --- Analytics (GET /api/analytics/by-category) ---
    async getAnalyticsData() {
        return this._get(`${API_BASE}/analytics/by-category`);
    }

    // --- Private Helper Methods ---
    async _get(url) {
        try {
            const response = await fetch(url);
            return this._handleResponse(response);
        } catch (error) {
            console.error(`[API GET Error] ${url}:`, error);
            ui.showStatus(`Network error. See console.`, 'error');
            throw error;
        }
    }

    async _post(url, body, stringify = true) {
        try {
            const options = {
                method: 'POST',
                body: stringify ? JSON.stringify(body) : body,
            };
            if (stringify) {
                options.headers = { 'Content-Type': 'application/json' };
            }
            const response = await fetch(url, options);
            return this._handleResponse(response);
        } catch (error) {
            console.error(`[API POST Error] ${url}:`, error);
            ui.showStatus(`Network error. See console.`, 'error');
            throw error;
        }
    }

    async _handleResponse(response) {
        const data = await response.json();
        if (!response.ok) {
            // Use the error message from the server's JSON response
            const errorMsg = data.message || `HTTP error! Status: ${response.status}`;
            console.error(`[API Error] ${response.url}:`, errorMsg);
            ui.showStatus(errorMsg, 'error'); // Show server error to user
            throw new Error(errorMsg);
        }
        return data; // Return successful JSON data
    }
}

// Create a singleton instance
export const api = new ApiService();

// Expose it on the window for debugging and for the init function
export function initApiService() {
    window.api = api;
} 
