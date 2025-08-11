// Centralized game state management
class GameState {
    constructor() {
        this.state = 'waiting'; // waiting, playing, gameOver, levelComplete, shop, inGameShop
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.money = 0;
        
        // Purchased power-ups for next level
        this.purchasedPowerUps = {
            portal: false,
            multiBall: false,
            extraLife: false
        };
        
        // Track purchases per level (for one-purchase-per-level restriction)
        this.levelPurchases = {
            extraLife: false,
            portal: false,
            multiBall: false
        };
        
        // Active special power-ups
        this.specialPowerUps = {
            portalActive: false,
            multiBallActive: false
        };
        
        // Active power-ups with timers
        this.activePowerUps = {
            widePaddle: { active: false, timer: 0, duration: 15000 },
            slowBall: { active: false, timer: 0, duration: 20000 }
        };
        
        // Player performance metrics for AI analysis
        this.playerMetrics = {
            ballsLost: 0,
            bricksHit: 0,
            totalBallBounces: 0,
            paddleHits: 0,
            missedBalls: 0,
            timeOnLevel: 0,
            consecutiveDeaths: 0,
            lastBallLossTime: 0,
            levelStartTime: Date.now(),
            accuracy: 0,
            skillLevel: 'average' // struggling, average, skilled
        };
        
        // Boss system state
        this.boss = {
            active: false,
            health: 0,
            maxHealth: 0,
            level: 0
        };
        
        // Pre-boss state preservation
        this.preBossState = {
            bricks: null,
            savedLevel: 0
        };
    }
    
    setState(newState) {
        this.state = newState;
        this.emit('stateChanged', newState);
    }
    
    getState() {
        return this.state;
    }
    
    addScore(points) {
        this.score += points;
        this.emit('scoreChanged', this.score);
    }
    
    addMoney(amount) {
        this.money += amount;
        this.emit('moneyChanged', this.money);
    }
    
    loseLife() {
        this.lives--;
        this.emit('livesChanged', this.lives);
        return this.lives <= 0;
    }
    
    addLife() {
        this.lives++;
        this.emit('livesChanged', this.lives);
    }
    
    nextLevel() {
        this.level++;
        this.emit('levelChanged', this.level);
        
        // Reset level purchases for new level
        for (const type in this.levelPurchases) {
            this.levelPurchases[type] = false;
        }
        
        // Reset level start time
        this.playerMetrics.levelStartTime = Date.now();
    }
    
    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.money = 0;
        this.state = 'waiting';
        
        // Reset purchased power-ups
        for (const type in this.purchasedPowerUps) {
            this.purchasedPowerUps[type] = false;
        }
        
        // Reset level purchases
        for (const type in this.levelPurchases) {
            this.levelPurchases[type] = false;
        }
        
        // Reset special power-ups
        for (const type in this.specialPowerUps) {
            this.specialPowerUps[type] = false;
        }
        
        // Reset active power-ups
        for (const type in this.activePowerUps) {
            this.activePowerUps[type].active = false;
        }
        
        // Reset boss state
        this.boss.active = false;
        this.boss.health = 0;
        this.boss.maxHealth = 0;
        this.boss.level = 0;
        this.preBossState.bricks = null;
        this.preBossState.savedLevel = 0;
        
        // Reset metrics
        Object.keys(this.playerMetrics).forEach(key => {
            if (key !== 'levelStartTime') this.playerMetrics[key] = 0;
        });
        this.playerMetrics.levelStartTime = Date.now();
        this.playerMetrics.skillLevel = 'average';
        
        this.emit('gameReset');
    }
    
    // Simple event system for module communication
    emit(event, data) {
        if (this.listeners && this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
    
    on(event, callback) {
        if (!this.listeners) this.listeners = {};
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(callback);
    }
    
    off(event, callback) {
        if (this.listeners && this.listeners[event]) {
            const index = this.listeners[event].indexOf(callback);
            if (index > -1) {
                this.listeners[event].splice(index, 1);
            }
        }
    }
}

// Export for use in other modules
window.GameState = GameState;
