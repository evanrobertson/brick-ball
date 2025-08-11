// Input system - handles keyboard and mouse input
class InputSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.keys = {};
        this.mouseX = canvas.width / 2;
        this.listeners = [];
        this.canvasScale = 1; // For responsive scaling
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Keyboard events
        const keyDownHandler = (e) => {
            this.keys[e.key] = true;
            
            // Prevent default behavior for space bar to avoid page scrolling
            if (e.key === ' ' || e.code === 'Space') {
                e.preventDefault();
            }
            
            this.emit('keyDown', e.key);
        };
        
        const keyUpHandler = (e) => {
            this.keys[e.key] = false;
            this.emit('keyUp', e.key);
        };
        
        // Mouse events
        const mouseMoveHandler = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const rawX = e.clientX - rect.left;
            
            // Adjust for canvas scaling
            this.mouseX = rawX / this.canvasScale;
            
            // Clamp to canvas bounds
            this.mouseX = Math.max(0, Math.min(this.canvas.width, this.mouseX));
            
            this.emit('mouseMove', this.mouseX);
        };
        
        // Add event listeners
        document.addEventListener('keydown', keyDownHandler);
        document.addEventListener('keyup', keyUpHandler);
        this.canvas.addEventListener('mousemove', mouseMoveHandler);
        
        // Store references for cleanup
        this.eventHandlers = {
            keyDown: keyDownHandler,
            keyUp: keyUpHandler,
            mouseMove: mouseMoveHandler
        };
    }
    
    isKeyPressed(key) {
        return !!this.keys[key];
    }
    
    getMouseX() {
        return this.mouseX;
    }
    
    // Update canvas scale for responsive design
    setCanvasScale(scale) {
        this.canvasScale = scale;
    }
    
    // Event system for input notifications
    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }
    
    off(event, callback) {
        if (this.listeners[event]) {
            const index = this.listeners[event].indexOf(callback);
            if (index > -1) {
                this.listeners[event].splice(index, 1);
            }
        }
    }
    
    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
    
    // Cleanup method
    destroy() {
        document.removeEventListener('keydown', this.eventHandlers.keyDown);
        document.removeEventListener('keyup', this.eventHandlers.keyUp);
        this.canvas.removeEventListener('mousemove', this.eventHandlers.mouseMove);
    }
    
    // Debug methods
    getActiveKeys() {
        return Object.keys(this.keys).filter(key => this.keys[key]);
    }
    
    simulateKeyPress(key) {
        this.keys[key] = true;
        this.emit('keyDown', key);
    }
    
    simulateKeyRelease(key) {
        this.keys[key] = false;
        this.emit('keyUp', key);
    }
    
    setMousePosition(x) {
        this.mouseX = x;
        this.emit('mouseMove', x);
    }
}

// Export for use in other modules
window.InputSystem = InputSystem;
