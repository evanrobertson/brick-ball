// HUD module - handles heads-up display updates
class HUD {
    constructor(gameState, powerUpSystem) {
        this.gameState = gameState;
        this.powerUpSystem = powerUpSystem;
        
        this.setupEventListeners();
        this.updateDisplay();
        
        // Make restart function globally available
        window.restartGame = () => this.restartGame();
    }
    
    setupEventListeners() {
        // Listen for game state changes
        this.gameState.on('scoreChanged', (score) => {
            document.getElementById('score').textContent = score;
        });
        
        this.gameState.on('livesChanged', (lives) => {
            document.getElementById('lives').textContent = lives;
        });
        
        this.gameState.on('levelChanged', (level) => {
            document.getElementById('level').textContent = level;
        });
        
        this.gameState.on('moneyChanged', (money) => {
            document.getElementById('money').textContent = money;
        });
        
        this.gameState.on('stateChanged', (state) => {
            this.handleStateChange(state);
        });
        
        // Update power-up display regularly
        setInterval(() => this.updatePowerUpDisplay(), 100);
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.gameState.score;
        document.getElementById('lives').textContent = this.gameState.lives;
        document.getElementById('level').textContent = this.gameState.level;
        document.getElementById('money').textContent = this.gameState.money;
    }
    
    updatePowerUpDisplay() {
        const statusElement = document.getElementById('powerUpStatus');
        const activeEffects = [];
        
        for (const type in this.gameState.activePowerUps) {
            const powerUp = this.gameState.activePowerUps[type];
            if (powerUp.active) {
                const timeLeft = Math.ceil((powerUp.duration - (Date.now() - powerUp.timer)) / 1000);
                const effectName = type === 'widePaddle' ? 'Wide Paddle' : 'Slow Ball';
                activeEffects.push(`${effectName}: ${timeLeft}s`);
            }
        }
        
        statusElement.textContent = activeEffects.join(' | ');
    }
    
    handleStateChange(state) {
        const gameOverDiv = document.getElementById('gameOver');
        
        if (state === 'gameOver') {
            document.getElementById('finalScore').textContent = this.gameState.score;
            gameOverDiv.style.display = 'block';
        } else {
            gameOverDiv.style.display = 'none';
        }
    }
    
    restartGame() {
        this.gameState.resetGame();
        this.gameState.emit('gameRestart');
        this.updateDisplay();
    }
    
    showGameMessage(message, duration = 2000) {
        // Create temporary message overlay
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px;
            border-radius: 10px;
            font-size: 24px;
            z-index: 1000;
            pointer-events: none;
        `;
        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            document.body.removeChild(messageDiv);
        }, duration);
    }
}

// Export for use in other modules
window.HUD = HUD;
