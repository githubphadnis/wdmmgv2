// packages/3_modules/receipt-scanner/ui/index.js
import { api } from '/web-client/src/core/ApiService.js';
import { ui } from '/web-client/src/core/UiService.js';
import { store } from '/web-client/src/state/Store.js';

// Module-specific DOM elements
let receiptImageInput, scanButton, editButton, saveButton, cancelEditButton,
    rawOcrTextDisplay, parsedDataDisplay, resultsSection;

async function handleScan() {
    console.log('[handleScan] Function started.'); 
    
    const files = Array.from(receiptImageInput.files);
    if (!files || files.length === 0) {
        console.log('[handleScan] Exiting: No files selected.'); 
        return ui.showStatus('Please select one or more image files.', 'error');
    }

    console.log(`[handleScan] ${files.length} file(s) selected.`); 
    scanButton.disabled = true;
    resetScanUI(false); 

    let successCount = 0;
    let errorCount = 0;

    console.log('[handleScan] Entering batch processing loop...'); 
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        console.log(`[handleScan] Processing file ${i + 1}: ${file.name}`); 
        ui.showStatus(`Scanning ${i + 1} of ${files.length}: ${file.name}...`);
        
        const formData = new FormData();
        formData.append('receiptImage', file);

        console.log('[handleScan] FormData created. Calling api.scanReceipt...'); 

        try {
            const data = await api.scanReceipt(formData); 
            console.log('[handleScan] API call successful.', data); 
            
            if (isDataComplete(data.parsedData)) {
                console.log('[handleScan] Data is complete, auto-saving...'); 
                ui.showStatus(`Scan ${i + 1} complete. Auto-saving...`, 'info');
                
                const dataToSave = {
                    ...data.parsedData,
                    rawOcrText: data.rawOcrText
                };

                await api.saveReceipt(dataToSave); 
                store.dispatch('receipt.saved', { source: 'scan-auto' }); 
                successCount++;

            } else {
                console.log('[handleScan] Data incomplete, requires review.'); 
                if (files.length === 1) {
                    ui.showStatus('Scan complete. Please review data.', 'info');
                    store.dispatch('SET_PARSED_DATA', { data: data.parsedData, rawOcrText: data.rawOcrText }); 
                    
                    // --- THIS IS THE FIX ---
                    // Use inline styles to override CSS
                    displayParsedDataForReview(data.parsedData);
                    if (rawOcrTextDisplay) rawOcrTextDisplay.textContent = data.rawOcrText; 
                    if (resultsSection) resultsSection.style.display = 'block';
                    if (editButton) editButton.style.display = 'inline-block';
                    // --- END FIX ---
                } else {
                    console.warn(`[handleScan] Receipt ${file.name} requires manual review, skipped in batch.`);
                    errorCount++;
                }
            }
        } catch (error) {
            console.error(`[handleScan] API call failed for ${file.name}:`, error); 
            errorCount++;
        }
    }
    
    console.log('[handleScan] Loop finished.'); 
    
    if (files.length > 1) {
        ui.showStatus(`Batch complete! Auto-saved: ${successCount}. Skipped/Failed: ${errorCount}.`, 'success');
    } else if (files.length === 1 && successCount === 1) {
        ui.showStatus('Receipt scanned and auto-saved!', 'success');
    }
    
    resetScanUI(false); 
    scanButton.disabled = false;
    console.log('[handleScan] Function finished.'); 
}

function resetScanUI(clearStatus = true) {
    if (receiptImageInput) receiptImageInput.value = '';
    if (rawOcrTextDisplay) rawOcrTextDisplay.textContent = '';
    if (parsedDataDisplay) parsedDataDisplay.innerHTML = '';
    
    // --- THIS IS THE FIX ---
    // Use inline styles to hide elements
    if (resultsSection) resultsSection.style.display = 'none';
    if (editButton) editButton.style.display = 'none';
    if (saveButton) saveButton.style.display = 'none';
    if (cancelEditButton) cancelEditButton.style.display = 'none';
    // --- END FIX ---

    if (clearStatus) ui.showStatus('Ready for new scan.');
    store.dispatch('CLEAR_PARSED_DATA');
}

// --- (Helper functions: isDataComplete, displayParsedDataForReview, makeParsedDataEditable are unchanged) ---
function isDataComplete(data) {
    if (!data || !data.store_name || !data.purchase_date || data.total == null) return false;
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) return false;
    for (const item of data.items) {
        if (!item.name || isNaN(parseFloat(item.quantity)) || isNaN(parseFloat(item.price))) return false;
    }
    return true;
}

function displayParsedDataForReview(data) {
    if (!parsedDataDisplay) return;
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

function makeParsedDataEditable() {
    const { currentParsedData } = store.getState();
    if (!currentParsedData || !parsedDataDisplay) return;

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

// --- THIS IS THE FIX ---
// Use inline styles to toggle button visibility
function handleEditClick() {
    makeParsedDataEditable();
    if (editButton) editButton.style.display = 'none';
    if (saveButton) saveButton.style.display = 'inline-block';
    if (cancelEditButton) cancelEditButton.style.display = 'inline-block';
}

function handleCancelClick() {
    const { currentParsedData } = store.getState();
    displayParsedDataForReview(currentParsedData);
    if (editButton) editButton.style.display = 'inline-block';
    if (saveButton) saveButton.style.display = 'none';
    if (cancelEditButton) cancelEditButton.style.display = 'none';
}
// --- END FIX ---


async function handleSaveClick() {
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

    const { currentRawOcrText } = store.getState();
    updatedData.rawOcrText = currentRawOcrText;

    ui.showStatus('Saving reviewed data...', 'info');
    if (saveButton) saveButton.disabled = true;
    if (cancelEditButton) cancelEditButton.disabled = true;
    
    try {
        await api.saveReceipt(updatedData);
        store.dispatch('receipt.saved', { source: 'scan-review' });
        ui.showStatus('Reviewed receipt saved successfully!', 'success');
        resetScanUI(true); // Clear everything
    } catch (error) {
        ui.showStatus(`Error saving: ${error.message}`, 'error');
        if (saveButton) saveButton.disabled = false;
        if (cancelEditButton) cancelEditButton.disabled = false;
    }
}


export function initScanner() {
    console.log('[initScanner] Initializing scanner module...');
    
    // 1. DOM Lookups
    receiptImageInput = document.getElementById('receiptImageInput');
    scanButton = document.getElementById('scanButton');
    editButton = document.getElementById('editButton');
    saveButton = document.getElementById('saveButton');
    cancelEditButton = document.getElementById('cancelEditButton');
    rawOcrTextDisplay = document.getElementById('rawOcrTextDisplay');
    parsedDataDisplay = document.getElementById('parsedDataDisplay');
    resultsSection = document.getElementById('resultsSection');

    // 2. Check which elements were found (Log errors for missing ones)
    if (!receiptImageInput) console.error("❌ [initScanner] 'receiptImageInput' not found!");
    if (!scanButton) console.error("❌ [initScanner] 'scanButton' not found!");
    if (!editButton) console.error("❌ [initScanner] 'editButton' not found!");
    if (!saveButton) console.error("❌ [initScanner] 'saveButton' not found!");
    if (!cancelEditButton) console.error("❌ [initScanner] 'cancelEditButton' not found!");
    if (!rawOcrTextDisplay) console.error("❌ [initScanner] 'rawOcrTextDisplay' not found!");
    if (!parsedDataDisplay) console.error("❌ [initScanner] 'parsedDataDisplay' not found!");
    if (!resultsSection) console.error("❌ [initScanner] 'resultsSection' not found!");
    
    // 3. Event Listeners (Only add if the element was found)
    if (scanButton) {
        scanButton.addEventListener('click', handleScan);
    } else {
        console.error('❌ [initScanner] Cannot add listener to "scanButton" because it was not found.');
    }
    
    if (editButton) editButton.addEventListener('click', handleEditClick);
    if (saveButton) saveButton.addEventListener('click', handleSaveClick);
    if (cancelEditButton) cancelEditButton.addEventListener('click', handleCancelClick);
    
    console.log('[initScanner] Scanner module initialized.');
}