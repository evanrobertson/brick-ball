// Paddle entity - handles paddle movement and collision
class Paddle {
    constructor(canvas) {
        this.canvas = canvas;
        this.x = canvas.width / 2 - 60;
        this.y = canvas.height - 30;
        this.width = 120;
        this.height = 15;
        this.speed = 8;
        this.originalWidth = 120;
    }
    
    update(inputSystem) {
        // Arrow key movement
        if (inputSystem.isKeyPressed('ArrowLeft') && this.x > 0) {
            const scale = inputSystem.canvasScale || 1;
            const scaledSpeed = this.speed * Math.max(1, scale);
            this.x -= scaledSpeed;
        }
        if (inputSystem.isKeyPressed('ArrowRight') && this.x < this.canvas.width - this.width) {
            const scale = inputSystem.canvasScale || 1;
            const scaledSpeed = this.speed * Math.max(1, scale);
            this.x += scaledSpeed;
        }
        
        // Mouse movement (smooth following)
        const targetX = inputSystem.getMouseX() - this.width / 2;
        const clampedX = Math.max(0, Math.min(this.canvas.width - this.width, targetX));
        const diff = clampedX - this.x;
        const scale = inputSystem.canvasScale || 1;
        const smoothness = 0.1 * Math.max(1, scale * 0.5); // Increase responsiveness with scale
        this.x += diff * smoothness;
    }
    
    applyWidePaddleEffect() {
        this.width = this.originalWidth * 1.5;
    }
    
    removeWidePaddleEffect() {
        this.width = this.originalWidth;
    }
    
    render(ctx, isWidePaddleActive) {
        // Different color if wide paddle is active
        ctx.fillStyle = isWidePaddleActive ? '#00FF00' : '#4CAF50';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
    
    // Get center position for ball positioning
    getCenterX() {
        return this.x + this.width / 2;
    }
    
    // Check if a point is within paddle bounds
    contains(x, y) {
        return x >= this.x && x <= this.x + this.width && 
               y >= this.y && y <= this.y + this.height;
    }
}

// Export for use in other modules
window.Paddle = Paddle;
