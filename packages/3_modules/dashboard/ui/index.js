// packages/3_modules/dashboard/ui/index.js
import { api } from '/web-client/src/core/ApiService.js';
import { ui } from '/web-client/src/core/UiService.js';
import { store } from '/web-client/src/state/Store.js';

// (Rest of the file is the same...)

// Module-specific DOM elements
let monthlyTotalDisplay;
let lastReceiptsList;
let refreshDashboardButton;

// This is the old `loadDashboardData`
async function loadDashboard(forceRefreshMessage = false) {
    ui.showStatus(forceRefreshMessage ? 'Refreshing dashboard...' : 'Loading dashboard...', 'info');
    try {
        const data = await api.getDashboardData();
        displayDashboardData(data); // Call local render function
        ui.showStatus('Dashboard data loaded.', 'success');
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        ui.showStatus(`Error loading dashboard: ${error.message}`, 'error');
    }
}

// This is the old `displayDashboardData`
function displayDashboardData(data) {
    // 1. Render Monthly Total
    monthlyTotalDisplay.innerHTML = ''; // Clear previous data
    if (data.monthlyTotal && Array.isArray(data.monthlyTotal) && data.monthlyTotal.length > 0) {
        data.monthlyTotal.forEach(totalData => {
            const totalValue = parseFloat(totalData.total).toFixed(2);
            const currencyCode = totalData.currency || 'N/A';
            const p = document.createElement('p');
            p.className = 'w3-xxlarge w3-text-green w3-center';
            if (data.monthlyTotal.length > 1) {
                p.style.marginBottom = "10px";
            }
            p.textContent = `${currencyCode} ${totalValue}`;
            monthlyTotalDisplay.appendChild(p);
        });
    } else {
        monthlyTotalDisplay.innerHTML = `<p class="w3-xxlarge w3-text-green w3-center">EUR 0.00</p>`;
    }

    // 2. Render Last Receipts
    lastReceiptsList.innerHTML = ''; // Clear previous data
    const normalizeDate = d => new Date(new Date(d).setHours(0, 0, 0, 0));
    const today = normalizeDate(new Date());
    const yesterday = normalizeDate(new Date(today.getTime() - 86400000));
    const last7Days = normalizeDate(new Date(today.getTime() - 6 * 86400000));
    const startOfMonth = normalizeDate(new Date(today.getFullYear(), today.getMonth(), 1));
    const groups = { Today: [], Yesterday: [], 'Last 7 Days': [], 'This Month': [], Earlier: [] };

    (data.lastReceipts || []).forEach(r => {
        const d = normalizeDate(r.purchase_date);
        if (d.getTime() === today.getTime()) groups.Today.push(r);
        else if (d.getTime() === yesterday.getTime()) groups.Yesterday.push(r);
        else if (d >= last7Days && d < yesterday) groups['Last 7 Days'].push(r);
        else if (d >= startOfMonth && d < last7Days) groups['This Month'].push(r);
        else groups.Earlier.push(r);
    });

    for (const group of Object.keys(groups)) {
        if (groups[group].length > 0) {
            const header = document.createElement('li');
            header.className = 'w3-light-grey w3-padding-small w3-border-bottom';
            header.textContent = group;
            lastReceiptsList.appendChild(header);
            groups[group].forEach(r => {
                const li = document.createElement('li');
                li.className = 'w3-padding-small';
                li.innerHTML = `<strong>${r.store_name || 'N/A'}</strong><br>Total: ${r.currency} ${Number(r.total_amount).toFixed(2)}`;
                lastReceiptsList.appendChild(li);
            });
        }
    }
}

// This is the main init function called by app.js
export function initDashboard() {
    // 1. Cache DOM Lookups
    monthlyTotalDisplay = document.getElementById('monthlyTotalDisplay');
    lastReceiptsList = document.getElementById('lastReceiptsList');
    refreshDashboardButton = document.getElementById('refreshDashboardButton');

    // 2. Wire Event Listeners
    refreshDashboardButton.addEventListener('click', () => loadDashboard(true));

    // 3. Listen for global events
    // When a receipt is saved by another module, we refresh the dashboard
    store.subscribe('receipt.saved', () => loadDashboard(false));

    // 4. Initial Load
    loadDashboard();
} 
