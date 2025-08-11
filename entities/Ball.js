// Ball entity - handles single and multi-ball physics
class Ball {
    constructor(gameState, canvas) {
        this.gameState = gameState;
        this.canvas = canvas;
        
        // Single ball properties
        this.ball = {
            x: canvas.width / 2,
            y: canvas.height - 50,
            radius: 12,
            dx: 0,
            dy: 0,
            speed: 6,
            originalSpeed: 6,
            onPaddle: true
        };
        
        // Multiple balls for multi-ball power-up
        this.balls = [];
    }
    
    reset(paddle) {
        this.ball.x = paddle.x + paddle.width / 2;
        this.ball.y = paddle.y - this.ball.radius - 2;
        this.ball.dx = 0;
        this.ball.dy = 0;
        this.ball.onPaddle = true;
        
        // Check for multi-ball power-up
        if (this.gameState.specialPowerUps.multiBallActive) {
            this.createMultiBalls(paddle);
            this.gameState.specialPowerUps.multiBallActive = false; // One-time use
        } else {
            this.balls = []; // Clear multi-balls
        }
    }
    
    createMultiBalls(paddle) {
        this.balls = [];
        for (let i = 0; i < 3; i++) {
            this.balls.push({
                x: paddle.x + paddle.width / 2 + (i - 1) * 30,
                y: paddle.y - this.ball.radius - 2,
                radius: this.ball.radius,
                dx: 0,
                dy: 0,
                speed: this.ball.speed,
                onPaddle: true
            });
        }
        this.ball.onPaddle = false; // Disable single ball
    }
    
    start() {
        if (this.balls.length > 0) {
            // Multi-ball mode
            for (let i = 0; i < this.balls.length; i++) {
                if (this.balls[i].onPaddle) {
                    this.balls[i].onPaddle = false;
                    // Give each ball a slightly different angle
                    const baseAngle = (Math.random() - 0.5) * 0.5; // Base random angle
                    const spreadAngle = (i - 1) * 0.3; // Spread balls apart
                    this.balls[i].dx = Math.sin(baseAngle + spreadAngle) * this.balls[i].speed;
                    this.balls[i].dy = -Math.cos(baseAngle + spreadAngle) * this.balls[i].speed;
                }
            }
        } else if (this.ball.onPaddle) {
            // Single ball mode
            this.ball.onPaddle = false;
            this.ball.dx = (Math.random() - 0.5) * 4; // Random horizontal direction
            this.ball.dy = -this.ball.speed;
        }
    }
    
    update(paddle, aiSystem, inputSystem) {
        if (this.balls.length > 0) {
            this.updateMultiBalls(paddle, inputSystem);
        } else {
            this.updateSingleBall(paddle, aiSystem, inputSystem);
        }
    }
    
    updateSingleBall(paddle, aiSystem, inputSystem) {
        if (this.ball.onPaddle) {
            // Ball follows paddle when on paddle
            this.ball.x = paddle.x + paddle.width / 2;
            this.ball.y = paddle.y - this.ball.radius - 2;
            return;
        }
        
        // Apply AI assistance
        if (aiSystem) {
            aiSystem.applyAssistance(this.ball, paddle);
        }
        
        // Move ball
        // Calculate scaled movement based on canvas scale for consistent speed feel
        const scale = inputSystem && inputSystem.canvasScale ? inputSystem.canvasScale : 1;
        const scaledDx = this.ball.dx * Math.max(1, scale);
        const scaledDy = this.ball.dy * Math.max(1, scale);
        
        this.ball.x += scaledDx;
        this.ball.y += scaledDy;
        
        // Wall collisions
        if (this.ball.x - this.ball.radius <= 0 || this.ball.x + this.ball.radius >= this.canvas.width) {
            this.ball.dx = -this.ball.dx;
            this.gameState.playerMetrics.totalBallBounces++;
        }
        
        if (this.ball.y - this.ball.radius <= 0) {
            this.ball.dy = -this.ball.dy;
            this.gameState.playerMetrics.totalBallBounces++;
        }
        
        // Paddle collision
        if (this.ball.y + this.ball.radius >= paddle.y && 
            this.ball.x >= paddle.x && 
            this.ball.x <= paddle.x + paddle.width &&
            this.ball.dy > 0) {
            
            this.handlePaddleCollision(this.ball, paddle);
        }
        
        // Ball falls below paddle
        if (this.ball.y > this.canvas.height) {
            this.handleBallLoss(this.ball, paddle);
        }
    }
    
    updateMultiBalls(paddle, inputSystem) {
        for (let i = this.balls.length - 1; i >= 0; i--) {
            const ballObj = this.balls[i];
            
            if (ballObj.onPaddle) {
                // Ball follows paddle when on paddle
                ballObj.x = paddle.x + paddle.width / 2 + (i - 1) * 30;
                ballObj.y = paddle.y - ballObj.radius - 2;
                continue;
            }
            
            // Move ball
            // Calculate scaled movement for multi-balls
            const scale = inputSystem && inputSystem.canvasScale ? inputSystem.canvasScale : 1;
            const scaledDx = ballObj.dx * Math.max(1, scale);
            const scaledDy = ballObj.dy * Math.max(1, scale);
            
            ballObj.x += scaledDx;
            ballObj.y += scaledDy;
            
            // Wall collisions
            if (ballObj.x - ballObj.radius <= 0 || ballObj.x + ballObj.radius >= this.canvas.width) {
                ballObj.dx = -ballObj.dx;
                this.gameState.playerMetrics.totalBallBounces++;
            }
            
            if (ballObj.y - ballObj.radius <= 0) {
                ballObj.dy = -ballObj.dy;
                this.gameState.playerMetrics.totalBallBounces++;
            }
            
            // Paddle collision
            if (ballObj.y + ballObj.radius >= paddle.y && 
                ballObj.x >= paddle.x && 
                ballObj.x <= paddle.x + paddle.width &&
                ballObj.dy > 0) {
                
                this.handlePaddleCollision(ballObj, paddle);
            }
            
            // Ball falls below paddle
            if (ballObj.y > this.canvas.height) {
                // Check for portal power-up
                if (this.gameState.specialPowerUps.portalActive) {
                    // Teleport ball to top
                    ballObj.y = 50;
                    ballObj.dy = Math.abs(ballObj.dy); // Make sure ball goes down
                    this.gameState.specialPowerUps.portalActive = false; // One-time use
                } else {
                    // Remove this ball
                    this.balls.splice(i, 1);
                    // If no balls left, lose life
                    if (this.balls.length === 0) {
                        this.gameState.emit('ballLost');
                    }
                }
            }
        }
    }
    
    handlePaddleCollision(ballObj, paddle) {
        // Calculate bounce angle based on where ball hits paddle
        const hitPos = (ballObj.x - paddle.x) / paddle.width;
        const angle = (hitPos - 0.5) * Math.PI * 0.6; // Max 54 degrees
        
        const speed = Math.sqrt(ballObj.dx * ballObj.dx + ballObj.dy * ballObj.dy);
        ballObj.dx = Math.sin(angle) * speed;
        ballObj.dy = -Math.cos(angle) * speed;
        
        this.gameState.playerMetrics.paddleHits++;
        this.gameState.playerMetrics.totalBallBounces++;
    }
    
    handleBallLoss(ballObj, paddle) {
        // Check for portal power-up
        if (this.gameState.specialPowerUps.portalActive) {
            // Teleport ball to top
            ballObj.y = 50;
            ballObj.dy = Math.abs(ballObj.dy); // Make sure ball goes down
            this.gameState.specialPowerUps.portalActive = false; // One-time use
        } else {
            this.gameState.emit('ballLost');
        }
    }
    
    increaseSpeed() {
        this.ball.speed += 0.5;
        this.ball.originalSpeed = this.ball.speed;
        
        // Also update multi-ball speeds
        for (let i = 0; i < this.balls.length; i++) {
            this.balls[i].speed = this.ball.speed;
        }
    }
    
    applySlowBallEffect() {
        this.ball.speed *= 0.7;
        // Also slow down multi-balls if active
        for (let i = 0; i < this.balls.length; i++) {
            this.balls[i].speed *= 0.7;
        }
    }
    
    removeSlowBallEffect() {
        this.ball.speed = this.ball.originalSpeed;
        // Also restore multi-ball speeds
        for (let i = 0; i < this.balls.length; i++) {
            this.balls[i].speed = this.ball.originalSpeed;
        }
    }
    
    render(ctx) {
        const slowBallActive = this.gameState.activePowerUps.slowBall.active;
        
        // Draw single ball (with trail if slow ball is active)
        if (this.balls.length === 0) {
            if (slowBallActive) {
                // Draw trail effect
                ctx.fillStyle = 'rgba(0, 136, 255, 0.3)';
                ctx.beginPath();
                ctx.arc(this.ball.x - this.ball.dx, this.ball.y - this.ball.dy, this.ball.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw multi-balls
        for (const ballObj of this.balls) {
            if (slowBallActive) {
                // Draw trail effect
                ctx.fillStyle = 'rgba(0, 136, 255, 0.3)';
                ctx.beginPath();
                ctx.arc(ballObj.x - ballObj.dx, ballObj.y - ballObj.dy, ballObj.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(ballObj.x, ballObj.y, ballObj.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Export for use in other modules
window.Ball = Ball;
