// PowerUp entity - handles power-up drops and effects
class PowerUp {
    constructor() {
        this.powerUps = [];
        
        // Power-up types
        this.types = {
            widePaddle: { color: '#00FF00', effect: 'Wide Paddle', dropChance: 0.15 },
            slowBall: { color: '#0088FF', effect: 'Slow Ball', dropChance: 0.15 }
        };
    }
    
    createPowerUp(x, y, gameState) {
        const dropChance = this.getSmartDropChance(gameState);
        if (Math.random() < dropChance) {
            const types = Object.keys(this.types);
            let selectedType;
            
            // Smart power-up selection for struggling players
            if (gameState.playerMetrics.skillLevel === 'struggling') {
                // Favor helpful power-ups
                selectedType = Math.random() < 0.7 ? 'widePaddle' : 'slowBall';
            } else {
                selectedType = types[Math.floor(Math.random() * types.length)];
            }
            
            this.powerUps.push({
                x: x,
                y: y,
                width: 30,
                height: 15,
                type: selectedType,
                color: this.types[selectedType].color,
                speed: 2
            });
        }
    }
    
    getSmartDropChance(gameState) {
        let baseChance = 0.15;
        
        if (gameState.playerMetrics.skillLevel === 'struggling') {
            baseChance = 0.25; // More power-ups for struggling players
        } else if (gameState.playerMetrics.skillLevel === 'skilled') {
            baseChance = 0.10; // Fewer power-ups for skilled players
        }
        
        return baseChance;
    }
    
    update(paddle, gameState) {
        // Move falling power-ups
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            powerUp.y += powerUp.speed;
            
            // Check collision with paddle
            if (powerUp.y + powerUp.height >= paddle.y &&
                powerUp.x + powerUp.width >= paddle.x &&
                powerUp.x <= paddle.x + paddle.width) {
                
                this.activatePowerUp(powerUp.type, gameState);
                this.powerUps.splice(i, 1);
                continue;
            }
            
            // Remove if off screen
            if (powerUp.y > 600) { // canvas height
                this.powerUps.splice(i, 1);
            }
        }
        
        // Update active power-up timers
        this.updateActiveTimers(gameState);
    }
    
    updateActiveTimers(gameState) {
        const currentTime = Date.now();
        for (const type in gameState.activePowerUps) {
            const powerUp = gameState.activePowerUps[type];
            if (powerUp.active) {
                if (currentTime - powerUp.timer > powerUp.duration) {
                    this.deactivatePowerUp(type, gameState);
                }
            }
        }
    }
    
    activatePowerUp(type, gameState) {
        const powerUp = gameState.activePowerUps[type];
        powerUp.active = true;
        powerUp.timer = Date.now();
        
        gameState.emit('powerUpActivated', { type, powerUp });
    }
    
    deactivatePowerUp(type, gameState) {
        const powerUp = gameState.activePowerUps[type];
        powerUp.active = false;
        
        gameState.emit('powerUpDeactivated', { type, powerUp });
    }
    
    render(ctx) {
        for (const powerUp of this.powerUps) {
            ctx.fillStyle = powerUp.color;
            ctx.fillRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.strokeRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);
            
            // Draw power-up symbol
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('P', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 4);
        }
    }
    
    // Debug methods for power-up testing
    forceCreatePowerUp(type, x, y) {
        this.powerUps.push({
            x: x || 400,
            y: y || 100,
            width: 30,
            height: 15,
            type: type,
            color: this.types[type].color,
            speed: 2
        });
    }
    
    forceActivatePowerUp(type, gameState, duration) {
        const powerUp = gameState.activePowerUps[type];
        if (powerUp) {
            powerUp.active = true;
            powerUp.timer = Date.now();
            if (duration) {
                powerUp.duration = duration * 1000; // Convert to milliseconds
            }
            gameState.emit('powerUpActivated', { type, powerUp });
        }
    }
    
    clearAllPowerUps() {
        this.powerUps = [];
    }
    
    getActivePowerUps(gameState) {
        const active = [];
        for (const type in gameState.activePowerUps) {
            if (gameState.activePowerUps[type].active) {
                const timeLeft = Math.ceil((gameState.activePowerUps[type].duration - (Date.now() - gameState.activePowerUps[type].timer)) / 1000);
                active.push({
                    type,
                    effect: this.types[type].effect,
                    timeLeft
                });
            }
        }
        return active;
    }
}

// Export for use in other modules
window.PowerUp = PowerUp;
