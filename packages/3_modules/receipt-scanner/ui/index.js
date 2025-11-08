// packages/3_modules/receipt-scanner/ui/index.js
import { api } from '../../../web-client/src/core/ApiService.js';
import { ui } from '../../../web-client/src/core/UiService.js';
import { store } from '../../../web-client/src/state/Store.js';

// Module-specific DOM elements
let receiptImageInput, scanButton, editButton, saveButton, cancelEditButton,
    rawOcrTextDisplay, parsedDataDisplay, resultsSection;

// This is the old `handleScanReceipt`
async function handleScan() {
    const files = receiptImageInput.files;
    if (!files || files.length === 0) {
        return ui.showStatus('Please select one or more image files.', 'error');
    }

    scanButton.disabled = true;
    resetScanUI(false); // Use our local reset function

    let successCount = 0;
    let errorCount = 0;

    // --- Batch Processing Logic ---
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        ui.showStatus(`Scanning ${i + 1} of ${files.length}: ${file.name}...`, 'info');

        const formData = new FormData();
        formData.append('receiptImage', file);

        try {
            const data = await api.scanReceipt(formData); // Use ApiService
            
            // Check if data is complete enough for auto-save
            if (isDataComplete(data.parsedData)) {
                ui.showStatus(`Scan ${i + 1} complete. Auto-saving...`, 'info');
                
                // Add the raw OCR text before saving
                const dataToSave = {
                    ...data.parsedData,
                    rawOcrText: data.rawOcrText
                };

                await api.saveReceipt(dataToSave); // Use ApiService
                store.dispatch('receipt.saved', { source: 'scan-auto' }); // Notify other modules
                successCount++;

            } else {
                // If only one file was uploaded, show it for manual review
                if (files.length === 1) {
                    ui.showStatus('Scan complete. Please review data.', 'info');
                    // Save data to the global store for other modules (like review/edit)
                    store.dispatch('SET_PARSED_DATA', { data: data.parsedData, rawOcrText: data.rawOcrText });
                    
                    // Display the data
                    displayParsedDataForReview(data.parsedData);
                    rawOcrTextDisplay.textContent = data.rawOcrText;
                    resultsSection.classList.remove('hidden');
                    editButton.style.display = 'inline-block'; // Show edit button
                } else {
                    console.warn(`Receipt ${file.name} requires manual review, skipped in batch.`);
                    errorCount++;
                }
            }
        } catch (error) {
            console.error(`Error scanning ${file.name}:`, error);
            ui.showStatus(`Error scanning ${file.name}: ${error.message}`, 'error');
            errorCount++;
        }
    }
    
    if (files.length > 1) {
        ui.showStatus(`Batch complete! Auto-saved: ${successCount}. Skipped/Failed: ${errorCount}.`, 'success');
    } else if (files.length === 1 && successCount === 1) {
        ui.showStatus('Receipt scanned and auto-saved!', 'success');
    }
    
    resetScanUI(false); // Clear file input
    scanButton.disabled = false;
}

// This is the old `resetUI`, now scoped to the scanner
function resetScanUI(clearStatus = true) {
    receiptImageInput.value = '';
    rawOcrTextDisplay.textContent = '';
    parsedDataDisplay.innerHTML = '';
    resultsSection.classList.add('hidden');
    editButton.style.display = 'none';
    saveButton.style.display = 'none';
    cancelEditButton.style.display = 'none';
    if (clearStatus) ui.showStatus('Ready for new scan.');
    
    // Clear data from the global store
    store.dispatch('CLEAR_PARSED_DATA');
}

// --- Helper Functions (copied from main.js) ---

// Checks if data is good enough for auto-save
function isDataComplete(data) {
    if (!data || !data.store_name || !data.purchase_date || data.total == null) return false;
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) return false;
    for (const item of data.items) {
        if (!item.name || isNaN(parseFloat(item.quantity)) || isNaN(parseFloat(item.price))) return false;
    }
    return true;
}

// Renders the read-only review (old `displayParsedDataForReview`)
function displayParsedDataForReview(data) {
    parsedDataDisplay.innerHTML = ''; // Clear
    const createField = (label, value) => {
        const div = document.createElement('div');
        div.innerHTML = `<span>${label}:</span> <span class="w3-text-blue">${value !== null ? value : 'N/A'}</span>`;
        return div;
    };
    parsedDataDisplay.appendChild(createField('Store Name', data.store_name));
    parsedDataDisplay.appendChild(createField('Purchase Date', data.purchase_date));
    parsedDataDisplay.appendChild(createField('Total', data.total));
    parsedDataDisplay.appendChild(document.createElement('hr'));
    (data.items || []).forEach((item, i) => {
        const div = document.createElement('div');
        div.className = 'w3-row w3-padding-small w3-border-bottom';
        div.dataset.index = i;
        div.innerHTML = `
            <div class="w3-col m4 s12"><strong>${item.name ?? ''}</strong></div>
            <div class="w3-col m4 s12">Qty: ${item.quantity ?? ''}</div>
            <div class="w3-col m4 s12">Price: ${item.price ?? ''}</div>
        `;
        parsedDataDisplay.appendChild(div);
    });
}

// Renders the editable form (old `makeParsedDataEditable`)
function makeParsedDataEditable() {
    const { currentParsedData } = store.getState();
    if (!currentParsedData) return;

    parsedDataDisplay.innerHTML = ''; // Clear
    const createEditableField = (label, value, type = 'text', fieldName) => {
        const div = document.createElement('div');
        div.className = 'w3-padding-small';
        const span = document.createElement('span');
        span.textContent = `${label}: `;
        const input = document.createElement('input');
        input.type = type;
        input.value = value !== null ? value : '';
        input.className = 'editable-field w3-input w3-border w3-round';
        input.dataset.field = fieldName;
        div.appendChild(span);
        div.appendChild(input);
        return div;
    };

    parsedDataDisplay.appendChild(createEditableField('Store Name', currentParsedData.store_name, 'text', 'store_name'));
    parsedDataDisplay.appendChild(createEditableField('Purchase Date', currentParsedData.purchase_date, 'datetime-local', 'purchase_date'));
    parsedDataDisplay.appendChild(createEditableField('Total', currentParsedData.total, 'number', 'total'));
    
    const itemsHeader = document.createElement('h4');
    itemsHeader.textContent = 'Items:';
    itemsHeader.className = 'w3-margin-top';
    parsedDataDisplay.appendChild(itemsHeader);

    (currentParsedData.items || []).forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'w3-row w3-border w3-margin-bottom w3-padding-small';
        itemDiv.dataset.index = index;
        itemDiv.innerHTML = `
            <div class="w3-col m4 s12">${createEditableField('Item Name', item.name, 'text', `items[${index}].name`).outerHTML}</div>
            <div class="w3-col m4 s12">${createEditableField('Quantity', item.quantity, 'number', `items[${index}].quantity`).outerHTML}</div>
            <div class="w3-col m4 s12">${createEditableField('Price', item.price, 'number', `items[${index}].price`).outerHTML}</div>
        `;
        parsedDataDisplay.appendChild(itemDiv);
    });
}

// --- Event Handlers for Edit/Save/Cancel ---

function handleEditClick() {
    makeParsedDataEditable();
    editButton.style.display = 'none';
    saveButton.style.display = 'inline-block';
    cancelEditButton.style.display = 'inline-block';
}

function handleCancelClick() {
    const { currentParsedData } = store.getState();
    displayParsedDataForReview(currentParsedData);
    editButton.style.display = 'inline-block';
    saveButton.style.display = 'none';
    cancelEditButton.style.display = 'none';
}

async function handleSaveClick() {
    // 1. Collect all the data from the editable fields
    const updatedData = {
        store_name: document.querySelector('[data-field="store_name"]').value,
        purchase_date: document.querySelector('[data-field="purchase_date"]').value,
        total: parseFloat(document.querySelector('[data-field="total"]').value),
        items: []
    };

    const itemElements = document.querySelectorAll('[data-index]');
    itemElements.forEach(itemEl => {
        const index = itemEl.dataset.index;
        updatedData.items.push({
            name: document.querySelector(`[data-field="items[${index}].name"]`).value,
            quantity: parseFloat(document.querySelector(`[data-field="items[${index}].quantity"]`).value),
            price: parseFloat(document.querySelector(`[data-field="items[${index}].price"]`).value)
        });
    });

    // 2. Add the raw OCR text from the store
    const { currentRawOcrText } = store.getState();
    updatedData.rawOcrText = currentRawOcrText;

    // 3. Save via the API
    ui.showStatus('Saving reviewed data...', 'info');
    saveButton.disabled = true;
    cancelEditButton.disabled = true;
    
    try {
        await api.saveReceipt(updatedData);
        store.dispatch('receipt.saved', { source: 'scan-review' });
        ui.showStatus('Reviewed receipt saved successfully!', 'success');
        resetScanUI(true); // Clear everything
    } catch (error) {
        ui.showStatus(`Error saving: ${error.message}`, 'error');
        saveButton.disabled = false;
        cancelEditButton.disabled = false;
    }
}

// This is the main init function called by app.js
export function initScanner() {
    // 1. DOM Lookups
    receiptImageInput = document.getElementById('receiptImageInput');
    scanButton = document.getElementById('scanButton');
    editButton = document.getElementById('editButton');
    saveButton = document.getElementById('saveButton');
    cancelEditButton = document.getElementById('cancelEditButton');
    rawOcrTextDisplay = document.getElementById('rawOcrTextDisplay');
    parsedDataDisplay = document.getElementById('parsedDataDisplay');
    resultsSection = document.getElementById('resultsSection');

    // 2. Event Listeners
    scanButton.addEventListener('click', handleScan);
    editButton.addEventListener('click', handleEditClick);
    saveButton.addEventListener('click', handleSaveClick);
    cancelEditButton.addEventListener('click', handleCancelClick);
} 
