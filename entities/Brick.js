// Brick entity - handles brick system and collision with enhanced visuals
class Brick {
    constructor() {
        this.bricks = [];
        
        // Brick configuration
        this.config = {
            rows: 6,
            cols: 10,
            width: 72,
            height: 24,
            padding: 6,
            offsetTop: 50,
            offsetLeft: 13
        };
        
        // Brick types with colors and properties
        this.types = {
            red: { color: '#FF4444', hits: 1, points: 10 },
            orange: { color: '#FF8844', hits: 1, points: 20 },
            yellow: { color: '#FFFF44', hits: 2, points: 30 },
            green: { color: '#44FF44', hits: 2, points: 40 }
        };
    }
    
    initialize() {
        this.bricks = [];
        const typeKeys = Object.keys(this.types);
        
        for (let row = 0; row < this.config.rows; row++) {
            for (let col = 0; col < this.config.cols; col++) {
                // Assign brick types by row
                let typeIndex;
                if (row < 2) typeIndex = 0; // red
                else if (row < 4) typeIndex = 1; // orange
                else if (row < 5) typeIndex = 2; // yellow
                else typeIndex = 3; // green
                
                const type = typeKeys[typeIndex];
                const brickType = this.types[type];
                
                this.bricks.push({
                    x: col * (this.config.width + this.config.padding) + this.config.offsetLeft,
                    y: row * (this.config.height + this.config.padding) + this.config.offsetTop,
                    width: this.config.width,
                    height: this.config.height,
                    type: type,
                    color: brickType.color,
                    hits: brickType.hits,
                    maxHits: brickType.hits,
                    points: brickType.points,
                    destroyed: false
                });
            }
        }
    }
    
    checkCollisions(ballObj, gameState, powerUpSystem, effectsSystem = null, audioSystem = null) {
        for (let i = 0; i < this.bricks.length; i++) {
            const brick = this.bricks[i];
            if (brick.destroyed) continue;
            
            // Check collision
            if (ballObj.x + ballObj.radius > brick.x &&
                ballObj.x - ballObj.radius < brick.x + brick.width &&
                ballObj.y + ballObj.radius > brick.y &&
                ballObj.y - ballObj.radius < brick.y + brick.height) {
                
                // Hit brick
                brick.hits--;
                gameState.playerMetrics.bricksHit++;
                gameState.playerMetrics.consecutiveDeaths = 0; // Reset consecutive deaths on successful hit
                
                // Play brick hit sound
                if (audioSystem) {
                    audioSystem.playBallBounce('brick');
                }
                
                if (brick.hits <= 0) {
                    brick.destroyed = true;
                    gameState.addScore(brick.points);
                    
                    // Play brick destroy sound
                    if (audioSystem) {
                        audioSystem.playBrickDestroy(brick.type);
                    }
                    
                    // Create destruction effect
                    if (effectsSystem) {
                        effectsSystem.createBrickDestroyEffect(
                            brick.x, brick.y, brick.width, brick.height, brick.type
                        );
                    }
                    
                    // New currency system: 50% chance for $2
                    if (Math.random() < 0.5) {
                        gameState.addMoney(2);
                    }
                    
                    // Create power-up chance
                    if (powerUpSystem) {
                        powerUpSystem.createPowerUp(brick.x + brick.width / 2, brick.y + brick.height, gameState);
                    }
                    
                    // Check if level complete
                    if (this.isLevelComplete()) {
                        gameState.emit('levelComplete');
                        return;
                    }
                }
                
                // Determine collision side and reflect ball
                const ballCenterX = ballObj.x;
                const ballCenterY = ballObj.y;
                const brickCenterX = brick.x + brick.width / 2;
                const brickCenterY = brick.y + brick.height / 2;
                
                const deltaX = ballCenterX - brickCenterX;
                const deltaY = ballCenterY - brickCenterY;
                
                if (Math.abs(deltaX / brick.width) > Math.abs(deltaY / brick.height)) {
                    ballObj.dx = -ballObj.dx; // Hit left or right side
                } else {
                    ballObj.dy = -ballObj.dy; // Hit top or bottom
                }
                
                gameState.playerMetrics.totalBallBounces++;
                break; // Only hit one brick per frame
            }
        }
    }
    
    isLevelComplete() {
        return this.bricks.every(brick => brick.destroyed);
    }
    
    render(ctx) {
        for (const brick of this.bricks) {
            if (!brick.destroyed) {
                this.renderBrickWithGradient(ctx, brick);
            }
        }
    }
    
    renderBrickWithGradient(ctx, brick) {
        ctx.save();
        
        // Create gradient based on brick type
        const gradient = this.createBrickGradient(ctx, brick);
        
        // Apply damage effect
        const damageAlpha = brick.hits / brick.maxHits;
        ctx.globalAlpha = 0.3 + (damageAlpha * 0.7); // Fade when damaged
        
        // Draw main brick with gradient
        ctx.fillStyle = gradient;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        
        // Reset alpha for other elements
        ctx.globalAlpha = 1;
        
        // Add texture pattern
        this.addBrickTexture(ctx, brick);
        
        // Draw highlight
        this.addBrickHighlight(ctx, brick);
        
        // Draw border
        ctx.strokeStyle = this.getBorderColor(brick);
        ctx.lineWidth = 1;
        ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
        
        // Add damage cracks if hit
        if (brick.hits < brick.maxHits) {
            this.addDamageCracks(ctx, brick);
        }
        
        ctx.restore();
    }
    
    createBrickGradient(ctx, brick) {
        const gradient = ctx.createLinearGradient(
            brick.x, brick.y, 
            brick.x, brick.y + brick.height
        );
        
        switch (brick.type) {
            case 'red':
                gradient.addColorStop(0, '#FF6666');
                gradient.addColorStop(0.3, '#FF4444');
                gradient.addColorStop(0.7, '#CC2222');
                gradient.addColorStop(1, '#AA1111');
                break;
            case 'orange':
                gradient.addColorStop(0, '#FFAA66');
                gradient.addColorStop(0.3, '#FF8844');
                gradient.addColorStop(0.7, '#DD6622');
                gradient.addColorStop(1, '#BB4411');
                break;
            case 'yellow':
                gradient.addColorStop(0, '#FFFF88');
                gradient.addColorStop(0.3, '#FFFF44');
                gradient.addColorStop(0.7, '#DDDD22');
                gradient.addColorStop(1, '#BBBB11');
                break;
            case 'green':
                gradient.addColorStop(0, '#66FF66');
                gradient.addColorStop(0.3, '#44FF44');
                gradient.addColorStop(0.7, '#22CC22');
                gradient.addColorStop(1, '#11AA11');
                break;
            default:
                gradient.addColorStop(0, '#888888');
                gradient.addColorStop(1, '#444444');
        }
        
        return gradient;
    }
    
    addBrickTexture(ctx, brick) {
        // Add subtle texture pattern
        ctx.save();
        ctx.globalAlpha = 0.2;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 0.5;
        
        // Draw texture lines based on brick type
        switch (brick.type) {
            case 'red':
                // Horizontal lines for fire effect
                for (let i = 0; i < 3; i++) {
                    const y = brick.y + (brick.height / 4) * (i + 1);
                    ctx.beginPath();
                    ctx.moveTo(brick.x + 2, y);
                    ctx.lineTo(brick.x + brick.width - 2, y);
                    ctx.stroke();
                }
                break;
            case 'orange':
                // Vertical lines
                for (let i = 0; i < 4; i++) {
                    const x = brick.x + (brick.width / 5) * (i + 1);
                    ctx.beginPath();
                    ctx.moveTo(x, brick.y + 2);
                    ctx.lineTo(x, brick.y + brick.height - 2);
                    ctx.stroke();
                }
                break;
            case 'yellow':
                // Diamond pattern
                ctx.beginPath();
                ctx.moveTo(brick.x + brick.width / 2, brick.y + 4);
                ctx.lineTo(brick.x + brick.width - 4, brick.y + brick.height / 2);
                ctx.lineTo(brick.x + brick.width / 2, brick.y + brick.height - 4);
                ctx.lineTo(brick.x + 4, brick.y + brick.height / 2);
                ctx.closePath();
                ctx.stroke();
                break;
            case 'green':
                // Circuit pattern
                ctx.beginPath();
                ctx.moveTo(brick.x + 4, brick.y + brick.height / 2);
                ctx.lineTo(brick.x + brick.width / 3, brick.y + brick.height / 2);
                ctx.lineTo(brick.x + brick.width / 3, brick.y + 4);
                ctx.lineTo(brick.x + (brick.width * 2/3), brick.y + 4);
                ctx.lineTo(brick.x + (brick.width * 2/3), brick.y + brick.height - 4);
                ctx.lineTo(brick.x + brick.width - 4, brick.y + brick.height - 4);
                ctx.stroke();
                break;
        }
        
        ctx.restore();
    }
    
    addBrickHighlight(ctx, brick) {
        // Add top highlight for 3D effect
        ctx.save();
        ctx.globalAlpha = 0.4;
        
        const highlightGradient = ctx.createLinearGradient(
            brick.x, brick.y,
            brick.x, brick.y + brick.height / 3
        );
        highlightGradient.addColorStop(0, '#FFFFFF');
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = highlightGradient;
        ctx.fillRect(brick.x + 1, brick.y + 1, brick.width - 2, brick.height / 3);
        
        ctx.restore();
    }
    
    getBorderColor(brick) {
        const damageAlpha = brick.hits / brick.maxHits;
        
        switch (brick.type) {
            case 'red': return damageAlpha > 0.5 ? '#AA0000' : '#660000';
            case 'orange': return damageAlpha > 0.5 ? '#AA4400' : '#664400';
            case 'yellow': return damageAlpha > 0.5 ? '#AAAA00' : '#666600';
            case 'green': return damageAlpha > 0.5 ? '#00AA00' : '#006600';
            default: return '#333333';
        }
    }
    
    addDamageCracks(ctx, brick) {
        ctx.save();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.6;
        
        const damageLevel = 1 - (brick.hits / brick.maxHits);
        const crackCount = Math.floor(damageLevel * 3) + 1;
        
        for (let i = 0; i < crackCount; i++) {
            ctx.beginPath();
            
            // Random crack pattern
            const startX = brick.x + Math.random() * brick.width;
            const startY = brick.y + Math.random() * brick.height;
            const endX = startX + (Math.random() - 0.5) * 20;
            const endY = startY + (Math.random() - 0.5) * 15;
            
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
        }
        
        ctx.restore();
    }
    
    // Debug method to destroy all bricks (for testing)
    destroyAll() {
        this.bricks.forEach(brick => {
            brick.destroyed = true;
        });
    }
    
    // Debug method to restore all bricks
    restoreAll() {
        this.bricks.forEach(brick => {
            brick.destroyed = false;
            brick.hits = brick.maxHits;
        });
    }
    
    // Get remaining brick count
    getRemainingCount() {
        return this.bricks.filter(brick => !brick.destroyed).length;
    }
}

// Export for use in other modules
window.Brick = Brick;
