// Power-Up Testing Debug Module
class PowerUpTester {
    constructor(gameState, powerUpSystem, ball, paddle, aiSystem, boss) {
        this.gameState = gameState;
        this.powerUpSystem = powerUpSystem;
        this.ball = ball;
        this.paddle = paddle;
        this.aiSystem = aiSystem;
        this.boss = boss;
        this.isVisible = false;
        
        this.createDebugPanel();
        this.createToggleButton();
    }
    
    createToggleButton() {
        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'debugToggle';
        toggleBtn.className = 'debug-toggle';
        toggleBtn.textContent = 'Debug Mode';
        toggleBtn.onclick = () => this.toggle();
        document.body.appendChild(toggleBtn);
    }
    
    createDebugPanel() {
        const panel = document.createElement('div');
        panel.id = 'debugPanel';
        panel.className = 'debug-panel';
        panel.style.display = 'none';
        
        panel.innerHTML = `
            <h3>Power-Up Tester</h3>
            
            <div class="debug-controls">
                <h4>Quick Power-Up Activation</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.activatePowerUp('widePaddle', 10)">Wide Paddle (10s)</button>
                    <button onclick="powerUpTester.activatePowerUp('slowBall', 15)">Slow Ball (15s)</button>
                </div>
                <div class="debug-row">
                    <button onclick="powerUpTester.activatePowerUp('widePaddle', 30)">Wide Paddle (30s)</button>
                    <button onclick="powerUpTester.activatePowerUp('slowBall', 30)">Slow Ball (30s)</button>
                </div>
                
                <h4>Special Power-Ups</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.activateSpecialPowerUp('portal')">Portal (Next Miss)</button>
                    <button onclick="powerUpTester.activateSpecialPowerUp('multiBall')">Multi-Ball (Next Level)</button>
                </div>
                <div class="debug-row">
                    <button onclick="powerUpTester.addExtraLife()">Extra Life (+1)</button>
                </div>
                
                <h4>Boss System</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.spawnBoss()">Spawn Boss</button>
                    <button onclick="powerUpTester.defeatBoss()">Defeat Boss</button>
                </div>
                <div class="debug-row">
                    <button onclick="powerUpTester.damageBoss()">Damage Boss (-1 HP)</button>
                    <button onclick="powerUpTester.healBoss()">Heal Boss (+1 HP)</button>
                </div>
                
                <h4>Power-Up Combos</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.activateCombo('widePaddle', 'slowBall')">Wide + Slow</button>
                    <button onclick="powerUpTester.activateCombo('portal', 'multiBall')">Portal + Multi</button>
                </div>
                
                <h4>Drop Testing</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.dropPowerUp('widePaddle')">Drop Wide Paddle</button>
                    <button onclick="powerUpTester.dropPowerUp('slowBall')">Drop Slow Ball</button>
                </div>
                
                <h4>AI Skill Testing</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.setAISkill('struggling')">Struggling</button>
                    <button onclick="powerUpTester.setAISkill('average')">Average</button>
                    <button onclick="powerUpTester.setAISkill('skilled')">Skilled</button>
                </div>
                
                <h4>Game State</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.setMoney(100)">$100</button>
                    <button onclick="powerUpTester.setMoney(500)">$500</button>
                    <button onclick="powerUpTester.setInfiniteLives()">Infinite Lives</button>
                </div>
                
                <h4>Clear Effects</h4>
                <div class="debug-row">
                    <button onclick="powerUpTester.clearAllPowerUps()">Clear All</button>
                    <button onclick="powerUpTester.clearDrops()">Clear Drops</button>
                </div>
                
                <div id="debugStatus" style="margin-top: 10px; font-size: 11px; color: #ccc;"></div>
            </div>
        `;
        
        document.body.appendChild(panel);
        this.panel = panel;
        
        // Update status every second
        setInterval(() => this.updateStatus(), 1000);
    }
    
    toggle() {
        this.isVisible = !this.isVisible;
        this.panel.style.display = this.isVisible ? 'block' : 'none';
        
        const toggleBtn = document.getElementById('debugToggle');
        if (this.isVisible) {
            toggleBtn.style.display = 'none';
        } else {
            toggleBtn.style.display = 'block';
        }
    }
    
    activatePowerUp(type, duration) {
        this.powerUpSystem.forceActivatePowerUp(type, this.gameState, duration);
        
        // Apply effects immediately
        if (type === 'widePaddle') {
            this.paddle.applyWidePaddleEffect();
        } else if (type === 'slowBall') {
            this.ball.applySlowBallEffect();
        }
        
        console.log(`Activated ${type} for ${duration} seconds`);
    }
    
    activateSpecialPowerUp(type) {
        if (type === 'portal') {
            this.gameState.specialPowerUps.portalActive = true;
            console.log('Portal activated - next ball miss will teleport to top');
        } else if (type === 'multiBall') {
            this.gameState.specialPowerUps.multiBallActive = true;
            console.log('Multi-ball activated - next ball reset will create 3 balls');
        }
    }
    
    addExtraLife() {
        this.gameState.addLife();
        console.log('Added extra life');
    }
    
    spawnBoss() {
        if (this.boss.active) {
            console.log('Boss is already active');
            return;
        }
        
        // Force spawn boss
        const brickSystem = window.gameEngine ? window.gameEngine.brick : null;
        if (brickSystem) {
            this.boss.forceSpawn(this.gameState, brickSystem);
            console.log('Boss force spawned!');
        } else {
            console.log('Could not access brick system');
        }
    }
    
    defeatBoss() {
        if (!this.boss.active) {
            console.log('No boss is active');
            return;
        }
        
        const brickSystem = window.gameEngine ? window.gameEngine.brick : null;
        if (brickSystem) {
            this.boss.forceDefeat(this.gameState, brickSystem);
            console.log('Boss defeated!');
        } else {
            console.log('Could not access brick system');
        }
    }
    
    damageBoss() {
        if (!this.boss.active) {
            console.log('No boss is active');
            return;
        }
        
        const brickSystem = window.gameEngine ? window.gameEngine.brick : null;
        if (brickSystem) {
            this.boss.takeDamage(this.gameState, brickSystem);
            console.log(`Boss damaged! Health: ${this.boss.health}/${this.boss.maxHealth}`);
        } else {
            console.log('Could not access brick system');
        }
    }
    
    healBoss() {
        if (!this.boss.active) {
            console.log('No boss is active');
            return;
        }
        
        if (this.boss.health < this.boss.maxHealth) {
            this.boss.health++;
            this.gameState.emit('bossDamaged', {
                health: this.boss.health,
                maxHealth: this.boss.maxHealth
            });
            console.log(`Boss healed! Health: ${this.boss.health}/${this.boss.maxHealth}`);
        } else {
            console.log('Boss is already at full health');
        }
    }
    
    activateCombo(type1, type2) {
        if (type1 === 'widePaddle' || type1 === 'slowBall') {
            this.activatePowerUp(type1, 20);
        } else {
            this.activateSpecialPowerUp(type1);
        }
        
        if (type2 === 'widePaddle' || type2 === 'slowBall') {
            this.activatePowerUp(type2, 20);
        } else {
            this.activateSpecialPowerUp(type2);
        }
        
        console.log(`Activated combo: ${type1} + ${type2}`);
    }
    
    dropPowerUp(type) {
        // Drop power-up at center of screen
        this.powerUpSystem.forceCreatePowerUp(type, 400, 100);
        console.log(`Dropped ${type} power-up`);
    }
    
    setAISkill(level) {
        this.aiSystem.setSkillLevel(level);
        console.log(`Set AI skill level to: ${level}`);
    }
    
    setMoney(amount) {
        this.gameState.money = amount;
        this.gameState.emit('moneyChanged', amount);
        console.log(`Set money to $${amount}`);
    }
    
    setInfiniteLives() {
        this.gameState.lives = 999;
        this.gameState.emit('livesChanged', 999);
        console.log('Set infinite lives (999)');
    }
    
    clearAllPowerUps() {
        // Clear active power-ups
        for (const type in this.gameState.activePowerUps) {
            this.gameState.activePowerUps[type].active = false;
        }
        
        // Clear special power-ups
        for (const type in this.gameState.specialPowerUps) {
            this.gameState.specialPowerUps[type] = false;
        }
        
        // Reset paddle and ball effects
        this.paddle.removeWidePaddleEffect();
        this.ball.removeSlowBallEffect();
        
        console.log('Cleared all power-up effects');
    }
    
    clearDrops() {
        this.powerUpSystem.clearAllPowerUps();
        console.log('Cleared all falling power-ups');
    }
    
    updateStatus() {
        if (!this.isVisible) return;
        
        const statusDiv = document.getElementById('debugStatus');
        if (!statusDiv) return;
        
        const activePowerUps = this.powerUpSystem.getActivePowerUps(this.gameState);
        const metrics = this.aiSystem.getMetrics();
        const bossStatus = this.boss.getStatus();
        
        let status = `<strong>Active Power-ups:</strong><br>`;
        if (activePowerUps.length === 0) {
            status += 'None<br>';
        } else {
            activePowerUps.forEach(pu => {
                status += `${pu.effect}: ${pu.timeLeft}s<br>`;
            });
        }
        
        status += `<br><strong>Special Power-ups:</strong><br>`;
        status += `Portal: ${this.gameState.specialPowerUps.portalActive ? 'Ready' : 'Inactive'}<br>`;
        status += `Multi-Ball: ${this.gameState.specialPowerUps.multiBallActive ? 'Ready' : 'Inactive'}<br>`;
        
        status += `<br><strong>Boss Status:</strong><br>`;
        if (bossStatus.active) {
            status += `Active: ${bossStatus.health}/${bossStatus.maxHealth} HP<br>`;
            status += `Position: (${Math.round(bossStatus.position.x)}, ${Math.round(bossStatus.position.y)})<br>`;
            status += `Level: ${bossStatus.level}<br>`;
        } else {
            status += `Inactive<br>`;
        }
        
        status += `<br><strong>AI Metrics:</strong><br>`;
        status += `Skill: ${metrics.skillLevel}<br>`;
        status += `Accuracy: ${(metrics.accuracy * 100).toFixed(1)}%<br>`;
        status += `Deaths: ${metrics.consecutiveDeaths}<br>`;
        
        status += `<br><strong>Game State:</strong><br>`;
        status += `Money: $${this.gameState.money}<br>`;
        status += `Lives: ${this.gameState.lives}<br>`;
        status += `Level: ${this.gameState.level}`;
        
        statusDiv.innerHTML = status;
    }
}

// Export for use in other modules
window.PowerUpTester = PowerUpTester;
