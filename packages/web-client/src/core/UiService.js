// packages/web-client/src/core/UiService.js

class UiService {
    constructor() {
        // Caches DOM lookups on init
        this.statusMessage = null;
        this.statusIndicatorDot = null;
        this.statusContainer = null;
    }

    init() {
        this.statusMessage = document.getElementById('statusMessage');
        this.statusIndicatorDot = document.getElementById('statusIndicatorDot');
        this.statusContainer = document.getElementById('statusMessageContainer');
        
        if (!this.statusMessage || !this.statusContainer) {
            console.warn('UI Service: Status message elements not found in DOM.');
        }
        console.log('UiService initialized.');
    }

    showStatus(message, type = 'info') {
        if (!this.statusContainer) return; // Do nothing if elements aren't found
        
        this.statusContainer.style.display = 'block';

        if (this.statusMessage) {
            this.statusMessage.textContent = message;
            this.statusMessage.className = `w3-panel w3-round ${
                type === 'error' ? 'w3-red' : type === 'success' ? 'w3-green' : 'w3-blue'
            }`;
        }

        if (this.statusIndicatorDot) {
            this.statusIndicatorDot.style.backgroundColor =
                type === 'error' ? '#f44336' :
                type === 'success' ? '#4CAF50' :
                '#2196F3';
        }
    }
}

// Create singleton instance
export const ui = new UiService();

// The init function to be called from app.js
export function initUiService() {
    ui.init();
    window.ui = ui; // Expose for debugging
} 
