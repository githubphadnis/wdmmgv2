// packages/3_modules/expense-analytics/ui/index.js
import { api } from '/web-client/src/core/ApiService.js';
import { ui } from '/web-client/src/core/UiService.js';

// (Rest of the file is the same...)
// Note: Assumes Chart.js is loaded via a <script> tag in your HTML
// Otherwise, you would import it: import Chart from 'chart.js/auto';

let analysisButton, analysisModal, categoryChartCanvas, categoryChart = null;

// This is the old `showAnalytics`
async function showAnalytics() {
    analysisModal.style.display = 'block';
    
    // Destroy the previous chart instance if it exists
    if (categoryChart) {
        categoryChart.destroy();
        categoryChart = null;
    }
    
    try {
        ui.showStatus('Loading analytics data...', 'info');
        const data = await api.getAnalyticsData(); // Use ApiService
        
        // Filter for a specific currency (e.g., EUR)
        // A more advanced chart would let you switch currencies
        const eurData = data.filter(d => d.currency === 'EUR');
        
        if (eurData.length === 0) {
            ui.showStatus('No EUR data available for analytics.', 'info');
            // Optionally render an empty state
            return;
        }

        const labels = eurData.map(d => d.category);
        const values = eurData.map(d => parseFloat(d.total));
        
        renderCategoryChart(labels, values);
        ui.showStatus('Analytics loaded.', 'success');

    } catch (error) {
        console.error('Error fetching analytics:', error);
        ui.showStatus(`Failed to fetch analytics: ${error.message}`, 'error');
    }
}

// This is the old `renderCategoryChart`
function renderCategoryChart(labels, data) {
    const ctx = categoryChartCanvas.getContext('2d');
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Spending in EUR',
                data: data,
                backgroundColor: [ // Your color palette
                    '#2ecc71', '#3498db', '#9b59b6', '#f1c40f',
                    '#e67e22', '#e74c3c', '#1abc9c', '#ecf0f1'
                ],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Spending by Category (EUR)'
                }
            }
        }
    });
}

// This is the main init function called by app.js
export function initAnalytics() {
    // 1. DOM Lookups
    analysisButton = document.getElementById('analysisButton');
    analysisModal = document.getElementById('analysisModal');
    categoryChartCanvas = document.getElementById('categoryChartCanvas');

    // 2. Event Listeners
    if (analysisButton) analysisButton.addEventListener('click', showAnalytics);
} 
