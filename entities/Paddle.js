// Paddle entity - handles paddle movement and collision
class Paddle {
    constructor(canvas) {
        this.canvas = canvas;
        this.x = canvas.width / 2 - 60;
        this.y = canvas.height - 30;
        this.width = 120;
        this.height = 15;
        this.speed = 480; // 8 pixels/frame * 60fps = 480 pixels/second
        this.originalWidth = 120;
    }

    update(inputSystem, deltaTime = 1/60) {
        // Arrow key movement with frame-rate independent movement
        if (inputSystem.isKeyPressed('ArrowLeft') && this.x > 0) {
            // Remove problematic canvas scaling - use consistent movement
            this.x -= this.speed * deltaTime;
        }
        if (inputSystem.isKeyPressed('ArrowRight') && this.x < this.canvas.width - this.width) {
            // Remove problematic canvas scaling - use consistent movement
            this.x += this.speed * deltaTime;
        }

        // Mouse movement (smooth following) - this doesn't need delta time as it's position-based
        const targetX = inputSystem.getMouseX() - this.width / 2;
        const clampedX = Math.max(0, Math.min(this.canvas.width - this.width, targetX));
        const diff = clampedX - this.x;
        const smoothness = 0.1; // Remove canvas scaling from smoothness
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
