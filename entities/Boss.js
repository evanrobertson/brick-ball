// Boss entity - special enemy that appears during levels
class Boss {
    constructor(canvas, level) {
        this.canvas = canvas;
        this.level = level;
        this.active = false;
        
        // Boss properties
        this.health = Math.min(5 + Math.floor(level / 2), 8); // Scale with level: 5-8 hits
        this.maxHealth = this.health;
        
        // Default dimensions (will be updated when image loads to maintain aspect ratio)
        this.width = 120;
        this.height = 80;
        this.x = canvas.width / 2 - this.width / 2; // Center horizontally
        this.y = 50; // Start near top
        this.speed = 0.5; // Very slow movement toward paddle
        
        // Visual effects
        this.hitFlash = 0; // Flash red when hit
        this.shakeOffset = { x: 0, y: 0 };
        
        // Load boss image
        this.image = new Image();
        this.image.src = 'images/the-boss.png';
        this.imageLoaded = false;
        
        this.image.onload = () => {
            this.imageLoaded = true;
            // Calculate proper dimensions maintaining aspect ratio
            const maxWidth = 120;
            const maxHeight = 80;
            const aspectRatio = this.image.naturalWidth / this.image.naturalHeight;
            
            if (aspectRatio > maxWidth / maxHeight) {
                // Image is wider, constrain by width
                this.width = maxWidth;
                this.height = maxWidth / aspectRatio;
            } else {
                // Image is taller, constrain by height
                this.height = maxHeight;
                this.width = maxHeight * aspectRatio;
            }
            
            // Recenter horizontally with new width
            this.x = canvas.width / 2 - this.width / 2;
        };
        
        // Fallback if image fails to load
        this.image.onerror = () => {
            console.warn('Boss image failed to load, using fallback rendering');
            this.imageLoaded = false;
        };
    }
    
    spawn(gameState, brickSystem) {
        if (this.active) return false;
        
        // Save current brick state
        this.savedBricks = JSON.parse(JSON.stringify(brickSystem.bricks));
        this.savedLevel = gameState.level;
        
        // Clear all bricks
        brickSystem.bricks.forEach(brick => {
            brick.destroyed = true;
        });
        
        // Reset boss properties
        this.health = Math.min(5 + Math.floor(this.level / 2), 8);
        this.maxHealth = this.health;
        this.x = this.canvas.width / 2 - this.width / 2;
        this.y = 50;
        this.hitFlash = 0;
        this.active = true;
        
        // Emit boss spawned event
        gameState.emit('bossSpawned', {
            health: this.health,
            maxHealth: this.maxHealth
        });
        
        console.log(`Boss spawned with ${this.health} health!`);
        return true;
    }
    
    update(gameState) {
        if (!this.active) return;
        
        // Move boss slowly downward
        this.y += this.speed;
        
        // Reduce hit flash effect
        if (this.hitFlash > 0) {
            this.hitFlash -= 2;
        }
        
        // Reduce shake effect
        this.shakeOffset.x *= 0.8;
        this.shakeOffset.y *= 0.8;
        
        // Check if boss reached paddle area (game over condition)
        if (this.y + this.height >= this.canvas.height - 100) {
            gameState.emit('bossReachedPaddle');
            this.active = false;
            return;
        }
    }
    
    checkCollision(ballObj, gameState, brickSystem) {
        if (!this.active) return false;
        
        // Check collision with ball
        if (ballObj.x + ballObj.radius > this.x &&
            ballObj.x - ballObj.radius < this.x + this.width &&
            ballObj.y + ballObj.radius > this.y &&
            ballObj.y - ballObj.radius < this.y + this.height) {
            
            // Take damage
            this.takeDamage(gameState, brickSystem);
            
            // Determine collision side and reflect ball
            const ballCenterX = ballObj.x;
            const ballCenterY = ballObj.y;
            const bossCenterX = this.x + this.width / 2;
            const bossCenterY = this.y + this.height / 2;
            
            const deltaX = ballCenterX - bossCenterX;
            const deltaY = ballCenterY - bossCenterY;
            
            if (Math.abs(deltaX / this.width) > Math.abs(deltaY / this.height)) {
                ballObj.dx = -ballObj.dx; // Hit left or right side
            } else {
                ballObj.dy = -ballObj.dy; // Hit top or bottom
            }
            
            gameState.playerMetrics.totalBallBounces++;
            return true;
        }
        
        return false;
    }
    
    takeDamage(gameState, brickSystem) {
        this.health--;
        this.hitFlash = 20; // Flash effect duration
        
        // Screen shake effect
        this.shakeOffset.x = (Math.random() - 0.5) * 8;
        this.shakeOffset.y = (Math.random() - 0.5) * 8;
        
        // Emit damage event
        gameState.emit('bossDamaged', {
            health: this.health,
            maxHealth: this.maxHealth
        });
        
        // Check if boss is defeated
        if (this.health <= 0) {
            this.defeat(gameState, brickSystem);
        }
    }
    
    defeat(gameState, brickSystem) {
        this.active = false;
        
        // Restore original brick state
        if (this.savedBricks) {
            brickSystem.bricks = JSON.parse(JSON.stringify(this.savedBricks));
        }
        
        // Award points and money
        const points = 500 + (this.level * 100); // Bonus points
        const money = 50 + (this.level * 10); // Bonus money
        
        gameState.addScore(points);
        gameState.addMoney(money);
        
        // Emit defeat event
        gameState.emit('bossDefeated', {
            points: points,
            money: money,
            level: this.level
        });
        
        console.log(`Boss defeated! Awarded ${points} points and $${money}`);
    }
    
    render(ctx) {
        if (!this.active) return;
        
        // Apply shake effect
        ctx.save();
        ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
        
        // Draw boss
        if (this.imageLoaded) {
            // Apply hit flash effect
            if (this.hitFlash > 0) {
                ctx.fillStyle = `rgba(255, 0, 0, ${this.hitFlash / 20 * 0.5})`;
                ctx.fillRect(this.x - 5, this.y - 5, this.width + 10, this.height + 10);
            }
            
            // Draw image with proper aspect ratio
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        } else {
            // Fallback rendering if image doesn't load
            ctx.fillStyle = this.hitFlash > 0 ? '#FF4444' : '#8B0000';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            
            // Draw simple boss face
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(this.x + this.width * 0.2, this.y + this.height * 0.25, this.width * 0.15, this.height * 0.25); // Left eye
            ctx.fillRect(this.x + this.width * 0.65, this.y + this.height * 0.25, this.width * 0.15, this.height * 0.25); // Right eye
            ctx.fillRect(this.x + this.width * 0.25, this.y + this.height * 0.65, this.width * 0.5, this.height * 0.15); // Mouth
            
            // Boss label
            ctx.fillStyle = '#FFF';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('BOSS', this.x + this.width / 2, this.y + this.height / 2 + 5);
        }
        
        // Draw health bar
        this.renderHealthBar(ctx);
        
        ctx.restore();
    }
    
    renderHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 8;
        const barX = this.x;
        const barY = this.y - 15;
        
        // Background
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Health bar
        const healthPercent = this.health / this.maxHealth;
        const healthWidth = barWidth * healthPercent;
        
        // Color based on health
        if (healthPercent > 0.6) {
            ctx.fillStyle = '#4CAF50'; // Green
        } else if (healthPercent > 0.3) {
            ctx.fillStyle = '#FF9800'; // Orange
        } else {
            ctx.fillStyle = '#F44336'; // Red
        }
        
        ctx.fillRect(barX, barY, healthWidth, barHeight);
        
        // Border
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // Health text
        ctx.fillStyle = '#FFF';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.health}/${this.maxHealth}`, barX + barWidth / 2, barY - 3);
    }
    
    // Check if boss should spawn (called from game logic)
    static shouldSpawn(gameState, brickSystem) {
        // Don't spawn on first level
        if (gameState.level < 2) return false;
        
        // Don't spawn if boss already active
        if (gameState.boss && gameState.boss.active) return false;
        
        // Check if at least 50% of bricks are destroyed
        const totalBricks = brickSystem.bricks.length;
        const destroyedBricks = brickSystem.bricks.filter(brick => brick.destroyed).length;
        const destructionPercent = destroyedBricks / totalBricks;
        
        if (destructionPercent < 0.5) return false;
        
        // 15% chance to spawn (low to moderate)
        return Math.random() < 0.15;
    }
    
    // Force spawn for debug purposes
    forceSpawn(gameState, brickSystem) {
        return this.spawn(gameState, brickSystem);
    }
    
    // Force defeat for debug purposes
    forceDefeat(gameState, brickSystem) {
        if (this.active) {
            this.defeat(gameState, brickSystem);
        }
    }
    
    // Get boss status for debug display
    getStatus() {
        return {
            active: this.active,
            health: this.health,
            maxHealth: this.maxHealth,
            position: { x: this.x, y: this.y },
            level: this.level
        };
    }
}

// Export for use in other modules
window.Boss = Boss;
