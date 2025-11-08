// packages/3_modules/manual-entry/ui/index.js
import { api } from '/web-client/src/core/ApiService.js';
import { ui } from '/web-client/src/core/UiService.js';
import { store } from '/web-client/src/state/Store.js';

// (Rest of the file is the same...)

// Module-specific DOM elements
let manualEntryBtn, manualModal, manualStore, manualDate, manualCurrency,
    manualTotal, manualItemsContainer, addItemBtn, saveManualBtn;

// This is the old `submitManualReceipt`
async function submitManualReceipt() {
    // 1. Collect data from the form
    const items = collectManualItems();
    const dataToSave = {
        store_name: manualStore.value.trim(),
        purchase_date: manualDate.value,
        total: parseFloat(manualTotal.value),
        items: items,
        currency: (manualCurrency.value || '').toUpperCase(),
        rawOcrText: 'MANUAL_ENTRY' // Add this flag
    };

    // 2. Validate
    if (!dataToSave.store_name || !dataToSave.purchase_date || isNaN(dataToSave.total) || dataToSave.items.length === 0) {
        ui.showStatus('Please fill store, date, total and at least one item.', 'error');
        return;
    }

    // 3. Save via the API
    ui.showStatus('Saving manual receipt...', 'info');
    saveManualBtn.disabled = true;

    try {
        await api.saveReceipt(dataToSave); // Use the centralized ApiService
        store.dispatch('receipt.saved', { source: 'manual' }); // Notify other modules
        manualModal.style.display = 'none';
        ui.showStatus('Manual receipt saved!', 'success');
    } catch (error) {
        ui.showStatus(`Error saving: ${error.message}`, 'error');
    } finally {
        saveManualBtn.disabled = false;
    }
}

// --- Helper Functions (copied from main.js) ---

// This is the old `openManualModal`
function openManualModal() {
    resetManualForm();
    // Set default date/time to now, rounded to the hour
    const now = new Date();
    now.setMinutes(0,0,0); // Clear minutes, seconds, ms
    // Format for datetime-local input (yyyy-MM-ddThh:mm)
    manualDate.value = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
                         .toISOString()
                         .slice(0,16);
    
    manualModal.style.display = 'block';
    addManualItem(); // Add one empty item row
}

// This is the old `resetManualForm`
function resetManualForm() {
    manualStore.value = '';
    manualCurrency.value = 'EUR'; // Default currency
    manualTotal.value = '';
    manualItemsContainer.innerHTML = ''; // Clear all item rows
}

// This is the old `addManualItem`
function addManualItem(name = '', qty = '', price = '') {
    const row = document.createElement('div');
    row.className = 'w3-row w3-padding-small w3-border-bottom';
    // Using w3-padding-small for spacing
    row.innerHTML = `
        <div class="w3-col m5 s12 w3-padding-small">
            <input class="w3-input w3-border w3-round" placeholder="Item name" value="${name}">
        </div>
        <div class="w3-col m2 s6 w3-padding-small">
            <input class="w3-input w3-border w3-round" type="number" step="0.01" placeholder="Qty" value="${qty}">
        </div>
        <div class="w3-col m3 s6 w3-padding-small">
            <input class="w3-input w3-border w3-round" type="number" step="0.01" placeholder="Price" value="${price}">
        </div>
        <div class="w3-col m2 s12 w3-padding-small">
            <button class="w3-button w3-small w3-red w3-round removeItemBtn">Remove</button>
        </div>
    `;
    // Add event listener to the new 'Remove' button
    row.querySelector('.removeItemBtn').addEventListener('click', () => row.remove());
    manualItemsContainer.appendChild(row);
}

// This is the old `collectManualItems`
function collectManualItems() {
    const rows = [...manualItemsContainer.children];
    return rows.map(r => {
        const [nameInput, qtyInput, priceInput] = r.querySelectorAll('input');
        return {
            name: nameInput.value.trim(),
            quantity: parseFloat(qtyInput.value),
            price: parseFloat(priceInput.value)
        };
    }).filter(it => it.name && !Number.isNaN(it.quantity) && !Number.isNaN(it.price)); // Filter out incomplete rows
}

// This is the main init function called by app.js
export function initManualEntry() {
    // 1. DOM Lookups
    manualEntryBtn = document.getElementById('manualEntryBtn');
    manualModal = document.getElementById('manualModal');
    manualStore = document.getElementById('manualStore');
    manualDate = document.getElementById('manualDate');
    manualCurrency = document.getElementById('manualCurrency');
    manualTotal = document.getElementById('manualTotal');
    manualItemsContainer = document.getElementById('manualItemsContainer');
    addItemBtn = document.getElementById('addItemBtn');
    saveManualBtn = document.getElementById('saveManualBtn');

    // 2. Event Listeners
    if (manualEntryBtn) manualEntryBtn.addEventListener('click', openManualModal);
    if (addItemBtn) addItemBtn.addEventListener('click', () => addManualItem()); // Add empty row
    if (saveManualBtn) saveManualBtn.addEventListener('click', submitManualReceipt);
}