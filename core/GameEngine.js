// Main Game Engine - coordinates all systems and entities with enhanced audio/visual features
class GameEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.isRunning = false;

        // Delta time tracking for frame-rate independent movement
        this.lastTime = 0;
        this.deltaTime = 0;

        this.initializeSystems();
        this.setupEventListeners();
        this.start();
    }

    initializeSystems() {
        // Initialize core systems
        this.gameState = new GameState();
        this.inputSystem = new InputSystem(this.canvas);
        this.aiSystem = new AISystem(this.gameState);

        // Initialize new enhanced systems
        this.audioSystem = new AudioSystem();
        this.effectsSystem = new EffectsSystem(this.canvas);
        this.backgroundSystem = new BackgroundSystem(this.canvas);

        // Initialize entities
        this.paddle = new Paddle(this.canvas);
        this.ball = new Ball(this.gameState, this.canvas);
        this.brick = new Brick();
        this.powerUpSystem = new PowerUp();
        this.boss = new Boss(this.canvas, this.gameState.level);

        // Initialize UI
        this.hud = new HUD(this.gameState, this.powerUpSystem);
        this.shop = new Shop(this.gameState, this.aiSystem);

        // Initialize debug system
        this.powerUpTester = new PowerUpTester(
            this.gameState,
            this.powerUpSystem,
            this.ball,
            this.paddle,
            this.aiSystem,
            this.boss
        );

        // Make debug system globally available
        window.powerUpTester = this.powerUpTester;

        // Initialize game
        this.brick.initialize();
        this.ball.reset(this.paddle);
    }

    setupEventListeners() {
        // Input events
        this.inputSystem.on('keyDown', (key) => {
            if (key === ' ' && this.gameState.getState() === 'waiting') {
                this.ball.start();
                this.gameState.setState('playing');

                // Resume audio context on first interaction
                this.audioSystem.resumeAudio();
            }
        });

        // Game state events
        this.gameState.on('ballLost', () => {
            this.handleBallLost();
        });

        this.gameState.on('levelComplete', () => {
            this.handleLevelComplete();
        });

        this.gameState.on('nextLevelReady', () => {
            this.startNextLevel();
        });

        this.gameState.on('gameRestart', () => {
            this.restartGame();
        });

        // Power-up events
        this.gameState.on('powerUpActivated', (data) => {
            this.handlePowerUpActivation(data);
        });

        this.gameState.on('powerUpDeactivated', (data) => {
            this.handlePowerUpDeactivation(data);
        });

        // Boss events
        this.gameState.on('bossSpawned', (data) => {
            this.handleBossSpawned(data);
        });

        this.gameState.on('bossDamaged', (data) => {
            this.handleBossDamaged(data);
        });

        this.gameState.on('bossDefeated', (data) => {
            this.handleBossDefeated(data);
        });

        this.gameState.on('bossReachedPaddle', () => {
            this.handleBossReachedPaddle();
        });
    }

    handleBallLost() {
        this.gameState.playerMetrics.ballsLost++;
        this.gameState.playerMetrics.missedBalls++;
        this.gameState.playerMetrics.consecutiveDeaths++;
        this.gameState.playerMetrics.lastBallLossTime = Date.now();

        const gameOver = this.gameState.loseLife();

        if (gameOver) {
            this.gameState.setState('gameOver');
            this.audioSystem.playGameOver();
            this.effectsSystem.clearAllEffects();
        } else {
            this.ball.reset(this.paddle);
            this.gameState.setState('waiting');
        }
    }

    handleLevelComplete() {
        this.audioSystem.playLevelComplete();
        this.effectsSystem.createLevelCompleteEffect();
        this.backgroundSystem.addStarburst(this.canvas.width / 2, this.canvas.height / 2);
    }

    handlePowerUpActivation(data) {
        const { type } = data;

        // Play power-up sound
        this.audioSystem.playPowerUpCollect();

        // Create visual effect
        const powerUp = this.powerUpSystem.powerUps.find(p => p.type === type);
        if (powerUp) {
            this.effectsSystem.createPowerUpEffect(powerUp.x, powerUp.y);
        }

        if (type === 'widePaddle') {
            this.paddle.applyWidePaddleEffect();
        } else if (type === 'slowBall') {
            this.ball.applySlowBallEffect();
        }
    }

    handlePowerUpDeactivation(data) {
        const { type } = data;

        if (type === 'widePaddle') {
            this.paddle.removeWidePaddleEffect();
        } else if (type === 'slowBall') {
            this.ball.removeSlowBallEffect();
        }
    }

    handleBossSpawned(data) {
        this.gameState.boss.active = true;
        this.gameState.boss.health = data.health;
        this.gameState.boss.maxHealth = data.maxHealth;
        this.gameState.boss.level = this.gameState.level;

        // Add screen shake for boss appearance
        this.effectsSystem.addScreenShake(10, 500);

        console.log('Boss has appeared!');
    }

    handleBossDamaged(data) {
        this.gameState.boss.health = data.health;

        // Play boss hit sound and create effect
        this.audioSystem.playBossHit();
        this.effectsSystem.createBossHitEffect(data.x || 400, data.y || 200);

        console.log(`Boss health: ${data.health}/${data.maxHealth}`);
    }

    handleBossDefeated(data) {
        this.gameState.boss.active = false;

        // Play boss defeat sound and create celebration effect
        this.audioSystem.playBossDefeat();
        this.effectsSystem.createLevelCompleteEffect();
        this.backgroundSystem.addStarburst(data.x || 400, data.y || 200);

        console.log(`Boss defeated! Earned ${data.points} points and $${data.money}`);
    }

    handleBossReachedPaddle() {
        console.log('Boss reached paddle! Game Over!');
        this.gameState.setState('gameOver');
        this.audioSystem.playGameOver();
    }

    startNextLevel() {
        // Update boss level
        this.boss.level = this.gameState.level;

        // Increase ball speed slightly
        this.ball.increaseSpeed();

        // Initialize new level
        this.brick.initialize();
        this.ball.reset(this.paddle);
        this.gameState.setState('waiting');

        // Clear effects for new level
        this.effectsSystem.clearAllEffects();
    }

    restartGame() {
        // Reset ball speed (convert from old frame-based to time-based)
        this.ball.ball.speed = this.ball.ball.originalSpeed = 360; // 6 pixels/frame * 60fps = 360 pixels/second

        // Reset paddle
        this.paddle.width = this.paddle.originalWidth;

        // Clear power-ups
        this.powerUpSystem.powerUps = [];
        this.ball.balls = [];

        // Reset boss
        this.boss.active = false;
        this.boss.level = 1;

        // Clear all effects
        this.effectsSystem.clearAllEffects();

        // Initialize game
        this.brick.initialize();
        this.ball.reset(this.paddle);
        this.gameState.setState('waiting');
    }

    update(deltaTime) {
        const state = this.gameState.getState();

        // Update background system
        this.backgroundSystem.update();
        this.backgroundSystem.cleanupTemporaryStars();

        // Update effects system
        this.effectsSystem.update();

        if (state === 'playing' || state === 'waiting') {
            // Update paddle with delta time
            this.paddle.update(this.inputSystem, deltaTime);

            // Update ball with delta time
            this.ball.update(this.paddle, this.aiSystem, this.inputSystem, deltaTime);

            // Ball trail effects disabled for better performance
            // Uncomment below to re-enable ball trails if desired
            /*
            if (this.ball.balls.length > 0) {
                // Multi-ball mode
                for (const ballObj of this.ball.balls) {
                    this.effectsSystem.createBallTrail(ballObj.x, ballObj.y);
                }
            } else {
                // Single ball mode
                this.effectsSystem.createBallTrail(this.ball.ball.x, this.ball.ball.y);
            }
            */

            // Update boss
            this.boss.update(this.gameState);

            // Check boss spawn conditions
            if (!this.boss.active && Boss.shouldSpawn(this.gameState, this.brick)) {
                this.boss.spawn(this.gameState, this.brick);
            }

            // Check collisions
            if (this.boss.active) {
                // Boss collision takes priority
                if (this.ball.balls.length > 0) {
                    // Multi-ball mode
                    for (const ballObj of this.ball.balls) {
                        this.boss.checkCollision(ballObj, this.gameState, this.brick);
                    }
                } else {
                    // Single ball mode
                    this.boss.checkCollision(this.ball.ball, this.gameState, this.brick);
                }
            } else {
                // Normal brick collisions with enhanced effects
                if (this.ball.balls.length > 0) {
                    // Multi-ball mode
                    for (const ballObj of this.ball.balls) {
                        this.brick.checkCollisions(ballObj, this.gameState, this.powerUpSystem, this.effectsSystem, this.audioSystem);
                    }
                } else {
                    // Single ball mode
                    this.brick.checkCollisions(this.ball.ball, this.gameState, this.powerUpSystem, this.effectsSystem, this.audioSystem);
                }
            }

            // Update power-ups with enhanced effects and delta time
            this.powerUpSystem.update(this.paddle, this.gameState, deltaTime);

            // Check for ball-paddle collisions to play sound
            this.checkBallPaddleCollisions();
        }
    }

    checkBallPaddleCollisions() {
        const checkCollision = (ballObj) => {
            if (ballObj.y + ballObj.radius >= this.paddle.y &&
                ballObj.y - ballObj.radius <= this.paddle.y + this.paddle.height &&
                ballObj.x >= this.paddle.x &&
                ballObj.x <= this.paddle.x + this.paddle.width) {

                // Play paddle bounce sound
                this.audioSystem.playBallBounce('paddle');
            }
        };

        if (this.ball.balls.length > 0) {
            // Multi-ball mode
            for (const ballObj of this.ball.balls) {
                checkCollision(ballObj);
            }
        } else {
            // Single ball mode
            checkCollision(this.ball.ball);
        }
    }

    render() {
        // Render background first
        this.backgroundSystem.render(this.ctx);

        // Render game entities
        this.brick.render(this.ctx);
        this.boss.render(this.ctx);
        this.powerUpSystem.render(this.ctx);
        this.paddle.render(this.ctx, this.gameState.activePowerUps.widePaddle.active);
        this.ball.render(this.ctx);

        // Render effects on top
        this.effectsSystem.render(this.ctx);

        // Render game state messages
        const state = this.gameState.getState();
        if (state === 'waiting') {
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Press SPACE to launch ball', this.canvas.width / 2, this.canvas.height / 2);
        } else if (state === 'levelComplete') {
            this.ctx.fillStyle = '#4CAF50';
            this.ctx.font = '32px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(`Level ${this.gameState.level - 1} Complete!`, this.canvas.width / 2, this.canvas.height / 2);
            this.ctx.font = '18px Arial';
            this.ctx.fillText('Next level starting...', this.canvas.width / 2, this.canvas.height / 2 + 40);
        }

        // Render boss warning if boss is active
        if (this.boss.active) {
            this.ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('⚠️ BOSS BATTLE ⚠️', this.canvas.width / 2, 30);
        }
    }

    gameLoop(currentTime = 0) {
        if (this.isRunning) {
            // Calculate delta time in seconds
            if (this.lastTime === 0) {
                this.lastTime = currentTime;
            }
            this.deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
            this.lastTime = currentTime;

            // Cap delta time to prevent large jumps (e.g., when tab becomes inactive)
            this.deltaTime = Math.min(this.deltaTime, 1/30); // Max 30fps equivalent

            this.update(this.deltaTime);
            this.render();
            requestAnimationFrame((time) => this.gameLoop(time));
        }
    }

    start() {
        this.isRunning = true;
        this.gameLoop();
    }

    stop() {
        this.isRunning = false;
    }

    // Debug methods
    getGameState() {
        return {
            state: this.gameState.getState(),
            score: this.gameState.score,
            lives: this.gameState.lives,
            level: this.gameState.level,
            money: this.gameState.money,
            bricksRemaining: this.brick.getRemainingCount(),
            activePowerUps: this.powerUpSystem.getActivePowerUps(this.gameState),
            aiMetrics: this.aiSystem.getMetrics(),
            boss: this.boss.getStatus(),
            audio: this.audioSystem.getState(),
            effects: {
                activeParticles: this.effectsSystem.getActiveParticleCount(),
                screenShake: this.effectsSystem.screenShake.active
            },
            background: this.backgroundSystem.getState()
        };
    }
}

// Export for use in other modules
window.GameEngine = GameEngine;
