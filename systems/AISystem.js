// AI system - handles performance analysis and adaptive difficulty
class AISystem {
    constructor(gameState) {
        this.gameState = gameState;
    }
    
    analyzePlayerPerformance() {
        const metrics = this.gameState.playerMetrics;
        
        if (metrics.totalBallBounces === 0) return;
        
        // Calculate accuracy
        metrics.accuracy = metrics.bricksHit / Math.max(metrics.totalBallBounces, 1);
        
        // Determine skill level
        if (metrics.accuracy < 0.3 || metrics.consecutiveDeaths > 2) {
            metrics.skillLevel = 'struggling';
        } else if (metrics.accuracy > 0.6) {
            metrics.skillLevel = 'skilled';
        } else {
            metrics.skillLevel = 'average';
        }
    }
    
    applyAssistance(ballObj, paddle) {
        this.analyzePlayerPerformance();
        const metrics = this.gameState.playerMetrics;
        
        if (metrics.skillLevel === 'struggling') {
            // Slightly increase paddle "magnetic" effect
            if (ballObj.y + ballObj.radius >= paddle.y - 5 && 
                ballObj.x >= paddle.x - 10 && 
                ballObj.x <= paddle.x + paddle.width + 10 &&
                ballObj.dy > 0) {
                
                // Subtle attraction to paddle center
                const paddleCenter = paddle.x + paddle.width / 2;
                const attraction = (paddleCenter - ballObj.x) * 0.02;
                ballObj.dx += attraction;
            }
            
            // Slightly reduce ball speed
            const currentSpeed = Math.sqrt(ballObj.dx * ballObj.dx + ballObj.dy * ballObj.dy);
            if (currentSpeed > ballObj.speed * 0.9) {
                ballObj.dx *= 0.98;
                ballObj.dy *= 0.98;
            }
        } else if (metrics.skillLevel === 'skilled') {
            // Increase challenge slightly
            const currentSpeed = Math.sqrt(ballObj.dx * ballObj.dx + ballObj.dy * ballObj.dy);
            if (currentSpeed < ballObj.speed * 1.1) {
                ballObj.dx *= 1.01;
                ballObj.dy *= 1.01;
            }
        }
    }
    
    getShopPricing(powerUpType) {
        const basePrices = { extraLife: 15, portal: 25, multiBall: 40 };
        let price = basePrices[powerUpType];
        
        // AI adjusts prices based on player skill
        if (this.gameState.playerMetrics.skillLevel === 'struggling') {
            price = Math.floor(price * 0.8); // 20% discount for struggling players
        } else if (this.gameState.playerMetrics.skillLevel === 'skilled') {
            price = Math.floor(price * 1.2); // 20% markup for skilled players
        }
        
        return price;
    }
    
    // Debug methods for testing AI behavior
    setSkillLevel(level) {
        if (['struggling', 'average', 'skilled'].includes(level)) {
            this.gameState.playerMetrics.skillLevel = level;
        }
    }
    
    simulatePerformance(accuracy, consecutiveDeaths) {
        this.gameState.playerMetrics.accuracy = accuracy;
        this.gameState.playerMetrics.consecutiveDeaths = consecutiveDeaths;
        this.gameState.playerMetrics.totalBallBounces = 100; // Fake some bounces for calculation
        this.gameState.playerMetrics.bricksHit = Math.floor(accuracy * 100);
        this.analyzePlayerPerformance();
    }
    
    getMetrics() {
        return {
            accuracy: this.gameState.playerMetrics.accuracy,
            skillLevel: this.gameState.playerMetrics.skillLevel,
            consecutiveDeaths: this.gameState.playerMetrics.consecutiveDeaths,
            bricksHit: this.gameState.playerMetrics.bricksHit,
            totalBallBounces: this.gameState.playerMetrics.totalBallBounces,
            paddleHits: this.gameState.playerMetrics.paddleHits
        };
    }
    
    resetMetrics() {
        const metrics = this.gameState.playerMetrics;
        Object.keys(metrics).forEach(key => {
            if (key !== 'levelStartTime') metrics[key] = 0;
        });
        metrics.levelStartTime = Date.now();
        metrics.skillLevel = 'average';
    }
}

// Export for use in other modules
window.AISystem = AISystem;
