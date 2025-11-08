// packages/web-client/src/state/Store.js

// This class implements the one from your architecture plan
class Store {
  constructor() {
    this.state = {
      // Data from the last scan (for review/edit)
      currentParsedData: null,
      currentRawOcrText: null,
      
      // The user ID (hardcoded from your main.js)
      adminUserId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12",
    };
    this.subscribers = new Map();
    console.log('Store initialized.');
  }

  /**
   * Get a snapshot of the current state.
   */
  getState() {
    return { ...this.state };
  }

  /**
   * Update the state and notify subscribers.
   * @param {string} actionType - The type of action (e.g., 'SET_PARSED_DATA').
   * @param {*} payload - The data for the action.
   */
  dispatch(actionType, payload) {
    console.log(`[Store] Dispatch: ${actionType}`, payload);
    
    // This is a simple "reducer"
    switch (actionType) {
      case 'SET_PARSED_DATA':
        this.state.currentParsedData = payload.data;
        this.state.currentRawOcrText = payload.rawOcrText;
        break;
      case 'CLEAR_PARSED_DATA':
        this.state.currentParsedData = null;
        this.state.currentRawOcrText = null;
        break;
      case 'receipt.saved':
        // This is an event, but we can also clear state here
        this.state.currentParsedData = null;
        this.state.currentRawOcrText = null;
        break;
      default:
        // Allow modules to dispatch their own events without state change
    }
    
    // Notify all subscribers for this action type
    (this.subscribers.get(actionType) || []).forEach(callback => {
        try {
            callback(payload);
        } catch (e) {
            console.error(`Error in store subscriber for ${actionType}:`, e);
        }
    });
  }

  /**
   * Subscribe to an action type.
   * @param {string} actionType - The action to listen for.
   * @param {function} callback - The function to call when the action is dispatched.
   */
  subscribe(actionType, callback) {
    if (!this.subscribers.has(actionType)) {
      this.subscribers.set(actionType, []);
    }
    this.subscribers.get(actionType).push(callback);
    console.log(`[Store] New subscriber for: ${actionType}`);
  }
}

// Create a singleton instance
export const store = new Store();

// The init function to be called from app.js
export function initStore() {
    window.store = store; // Expose for debugging
} 
