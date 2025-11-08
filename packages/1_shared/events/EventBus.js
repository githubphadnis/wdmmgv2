// packages/1_shared/events/EventBus.js

// This is a simple, in-memory event bus as per your plan.
// For production, you might swap this with RabbitMQ or Kafka.
class EventBus {
    constructor() {
        this.events = new Map();
        this.history = [];
        console.log('EventBus initialized.');
    }
    
    emit(eventName, payload) {
        console.log(`[Event] Emit: ${eventName}`, payload);
        
        // Log to history
        this.history.push({ eventName, payload, timestamp: new Date() });
        
        // Emit to all subscribers
        if (this.events.has(eventName)) {
            this.events.get(eventName).forEach(handler => {
                try {
                    handler(payload); // Can be async, but we don't await
                } catch (e) {
                    console.error(`Error in event handler for ${eventName}:`, e);
                }
            });
        }
    }
    
    on(eventName, handler) {
        if (!this.events.has(eventName)) {
            this.events.set(eventName, []);
        }
        this.events.get(eventName).push(handler);
        console.log(`[Event] New subscriber for: ${eventName}`);
    }
    
    replay(fromTimestamp) {
        // (Implementation for debugging/testing)
    }
}

// Export a singleton instance so all modules share the same bus
export const eventBus = new EventBus(); 
