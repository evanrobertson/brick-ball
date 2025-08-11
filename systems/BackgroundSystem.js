// Background System - handles animated galaxy/starfield background
// OPTIMIZED VERSION for better performance
class BackgroundSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // Star layers for parallax effect (REDUCED counts)
        this.starLayers = [];
        this.nebulaClouds = [];
        this.shootingStars = [];
        
        // Animation state
        this.time = 0;
        this.nebulaOffset = 0;
        
        // Performance optimization
        this.performanceMode = 'normal';
        this.frameCounter = 0;
        this.updateFrequency = 1; // Update every N frames
        
        // Pre-calculated values for performance
        this.preCalculatedTwinkle = [];
        this.twinkleIndex = 0;
        
        // Configuration (OPTIMIZED counts)
        this.config = {
            starLayers: [
                { count: 60, speed: 0.1, size: 1, alpha: 0.6 },      // Reduced from 100
                { count: 35, speed: 0.3, size: 1.5, alpha: 0.8 },    // Reduced from 60
                { count: 20, speed: 0.5, size: 2, alpha: 1.0 }       // Reduced from 30
            ],
            nebulaClouds: 2,                                          // Reduced from 3
            shootingStarChance: 0.001                                 // Reduced from 0.002
        };
        
        this.initialize();
    }
    
    initialize() {
        this.createStarLayers();
        this.createNebulaClouds();
        this.preCalculateTwinkle();
    }
    
    // Pre-calculate twinkling values for performance
    preCalculateTwinkle() {
        this.preCalculatedTwinkle = [];
        for (let i = 0; i < 360; i++) {
            this.preCalculatedTwinkle.push(Math.sin(i * Math.PI / 180) * 0.3 + 0.7);
        }
    }
    
    createStarLayers() {
        this.starLayers = [];
        
        this.config.starLayers.forEach((layerConfig, layerIndex) => {
            const stars = [];
            
            for (let i = 0; i < layerConfig.count; i++) {
                stars.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    size: layerConfig.size + Math.random() * 0.5,
                    brightness: 0.5 + Math.random() * 0.5,
                    twinkleSpeed: 2 + Math.random() * 3,              // Pre-calculated index increment
                    twinklePhase: Math.floor(Math.random() * 360),    // Use integer index
                    color: this.getStarColor()
                });
            }
            
            this.starLayers.push({
                stars: stars,
                speed: layerConfig.speed,
                alpha: layerConfig.alpha
            });
        });
    }
    
    getStarColor() {
        const colors = [
            '#FFFFFF', // White
            '#FFFFCC', // Warm white
            '#CCCCFF', // Cool white
            '#FFCCCC', // Reddish
            '#CCFFFF', // Bluish
            '#FFFFAA'  // Yellowish
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    createNebulaClouds() {
        this.nebulaClouds = [];
        
        for (let i = 0; i < this.config.nebulaClouds; i++) {
            this.nebulaClouds.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                width: 200 + Math.random() * 300,
                height: 150 + Math.random() * 200,
                baseAlpha1: 0.08 + Math.random() * 0.04,
                baseAlpha2: 0.04 + Math.random() * 0.02,
                hue: Math.floor(Math.random() * 360),
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.0005,        // Reduced rotation speed
                pulseSpeed: 1 + Math.random() * 2,                    // Pre-calculated index increment
                pulsePhase: Math.floor(Math.random() * 360)           // Use integer index
            });
        }
    }
    
    createShootingStar() {
        if (Math.random() < this.config.shootingStarChance) {
            const side = Math.floor(Math.random() * 4);
            let startX, startY, endX, endY;
            
            // Start from random edge
            switch (side) {
                case 0: // Top
                    startX = Math.random() * this.canvas.width;
                    startY = -10;
                    endX = startX + (Math.random() - 0.5) * 200;
                    endY = this.canvas.height / 2 + Math.random() * 200;
                    break;
                case 1: // Right
                    startX = this.canvas.width + 10;
                    startY = Math.random() * this.canvas.height;
                    endX = this.canvas.width / 2 - Math.random() * 200;
                    endY = startY + (Math.random() - 0.5) * 200;
                    break;
                case 2: // Bottom
                    startX = Math.random() * this.canvas.width;
                    startY = this.canvas.height + 10;
                    endX = startX + (Math.random() - 0.5) * 200;
                    endY = this.canvas.height / 2 - Math.random() * 200;
                    break;
                case 3: // Left
                    startX = -10;
                    startY = Math.random() * this.canvas.height;
                    endX = this.canvas.width / 2 + Math.random() * 200;
                    endY = startY + (Math.random() - 0.5) * 200;
                    break;
            }
            
            this.shootingStars.push({
                startX: startX,
                startY: startY,
                endX: endX,
                endY: endY,
                progress: 0,
                speed: 0.015 + Math.random() * 0.02,                  // Slightly slower
                length: 25 + Math.random() * 35,                      // Shorter trails
                brightness: 0.7 + Math.random() * 0.2                 // Reduced brightness
            });
        }
    }
    
    update() {
        this.frameCounter++;
        
        // Adaptive update frequency based on performance
        if (this.frameCounter % this.updateFrequency !== 0) {
            return;
        }
        
        this.time += 0.016; // Assume 60fps
        this.nebulaOffset += 0.3; // Reduced from 0.5
        this.twinkleIndex = (this.twinkleIndex + 1) % 360;
        
        // Update star positions (parallax scrolling) - OPTIMIZED
        this.starLayers.forEach(layer => {
            layer.stars.forEach(star => {
                star.y += layer.speed;
                
                // Wrap around when star goes off screen
                if (star.y > this.canvas.height + 10) {
                    star.y = -10;
                    star.x = Math.random() * this.canvas.width;
                }
                
                // Update twinkling using pre-calculated values
                star.twinklePhase = (star.twinklePhase + star.twinkleSpeed) % 360;
            });
        });
        
        // Update nebula clouds - OPTIMIZED
        this.nebulaClouds.forEach(cloud => {
            cloud.rotation += cloud.rotationSpeed;
            cloud.pulsePhase = (cloud.pulsePhase + cloud.pulseSpeed) % 360;
        });
        
        // Update shooting stars
        this.shootingStars = this.shootingStars.filter(star => {
            star.progress += star.speed;
            return star.progress < 1;
        });
        
        // Create new shooting stars (less frequently)
        if (this.frameCounter % 3 === 0) {
            this.createShootingStar();
        }
    }
    
    render(ctx) {
        // Clear with deep space color
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#000011');
        gradient.addColorStop(0.5, '#000033');
        gradient.addColorStop(1, '#000011');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Render nebula clouds (less frequently)
        if (this.frameCounter % 2 === 0) {
            this.renderNebulaClouds(ctx);
        }
        
        // Render star layers (back to front) - OPTIMIZED
        this.starLayers.forEach(layer => {
            this.renderStarLayerOptimized(ctx, layer);
        });
        
        // Render shooting stars (less frequently)
        if (this.shootingStars.length > 0) {
            this.renderShootingStars(ctx);
        }
    }
    
    renderNebulaClouds(ctx) {
        ctx.save();
        
        this.nebulaClouds.forEach(cloud => {
            ctx.save();
            ctx.translate(cloud.x, cloud.y);
            ctx.rotate(cloud.rotation);
            
            // Create fresh gradient each time with safe values
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, cloud.width / 2);
            
            // Pulsing effect using pre-calculated values with safety checks
            const pulseIndex = Math.floor(cloud.pulsePhase) % 360;
            const pulse = this.preCalculatedTwinkle[pulseIndex] || 0.7;
            
            // Calculate safe alpha values
            const alpha1 = Math.max(0.01, Math.min(0.15, cloud.baseAlpha1 * pulse));
            const alpha2 = Math.max(0.01, Math.min(0.08, cloud.baseAlpha2 * pulse));
            
            // Create HSL colors for better performance and safety
            const color1 = `hsla(${cloud.hue}, 70%, 50%, ${alpha1.toFixed(3)})`;
            const color2 = `hsla(${(cloud.hue + 60) % 360}, 60%, 40%, ${alpha2.toFixed(3)})`;
            
            gradient.addColorStop(0, color1);
            gradient.addColorStop(0.5, color2);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(-cloud.width / 2, -cloud.height / 2, cloud.width, cloud.height);
            
            ctx.restore();
        });
        
        ctx.restore();
    }
    
    // OPTIMIZED star layer rendering
    renderStarLayerOptimized(ctx, layer) {
        ctx.save();
        ctx.globalAlpha = layer.alpha;
        
        // Group stars by color for batch rendering
        const colorGroups = {};
        
        layer.stars.forEach(star => {
            if (!colorGroups[star.color]) {
                colorGroups[star.color] = [];
            }
            colorGroups[star.color].push(star);
        });
        
        // Render each color group in batch
        for (const color in colorGroups) {
            const stars = colorGroups[color];
            ctx.fillStyle = color;
            
            stars.forEach(star => {
                // Calculate twinkling brightness using pre-calculated values
                const twinkleIndex = Math.floor(star.twinklePhase) % 360;
                const twinkle = this.preCalculatedTwinkle[twinkleIndex] || 0.7;
                const brightness = star.brightness * twinkle;
                
                ctx.globalAlpha = layer.alpha * brightness;
                
                // Use fillRect for better performance than arc
                const size = star.size;
                ctx.fillRect(star.x - size/2, star.y - size/2, size, size);
                
                // Add glow effect for larger stars (simplified)
                if (star.size > 1.5 && brightness > 0.8) {
                    ctx.globalAlpha = layer.alpha * brightness * 0.2;
                    const glowSize = size * 1.5;
                    ctx.fillRect(star.x - glowSize/2, star.y - glowSize/2, glowSize, glowSize);
                }
            });
        }
        
        ctx.restore();
    }
    
    renderShootingStars(ctx) {
        ctx.save();
        
        this.shootingStars.forEach(star => {
            const currentX = star.startX + (star.endX - star.startX) * star.progress;
            const currentY = star.startY + (star.endY - star.startY) * star.progress;
            
            // Calculate trail positions
            const trailLength = star.length * star.progress;
            const angle = Math.atan2(star.endY - star.startY, star.endX - star.startX);
            const trailEndX = currentX - Math.cos(angle) * trailLength;
            const trailEndY = currentY - Math.sin(angle) * trailLength;
            
            // Simplified gradient for trail
            const gradient = ctx.createLinearGradient(currentX, currentY, trailEndX, trailEndY);
            gradient.addColorStop(0, `rgba(255, 255, 255, ${star.brightness.toFixed(2)})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            // Draw shooting star trail
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.5; // Reduced from 2
            ctx.lineCap = 'round';
            
            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.lineTo(trailEndX, trailEndY);
            ctx.stroke();
            
            // Draw bright head (simplified)
            ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness.toFixed(2)})`;
            ctx.fillRect(currentX - 1, currentY - 1, 2, 2);
        });
        
        ctx.restore();
    }
    
    // Add special effects for game events (OPTIMIZED)
    addStarburst(x, y) {
        // Create fewer temporary bright stars
        for (let i = 0; i < 12; i++) { // Reduced from 20
            const angle = (i / 12) * Math.PI * 2;
            const distance = 40 + Math.random() * 80; // Reduced spread
            const starX = x + Math.cos(angle) * distance;
            const starY = y + Math.sin(angle) * distance;
            
            if (starX >= 0 && starX <= this.canvas.width && 
                starY >= 0 && starY <= this.canvas.height) {
                
                // Add to the front star layer
                this.starLayers[this.starLayers.length - 1].stars.push({
                    x: starX,
                    y: starY,
                    size: 1.5 + Math.random() * 1.5, // Smaller stars
                    brightness: 1,
                    twinkleSpeed: 5,
                    twinklePhase: 0,
                    color: '#FFFFFF',
                    temporary: true,
                    life: 40 // Shorter life (reduced from 60)
                });
            }
        }
    }
    
    // Clean up temporary stars
    cleanupTemporaryStars() {
        this.starLayers.forEach(layer => {
            layer.stars = layer.stars.filter(star => {
                if (star.temporary) {
                    star.life--;
                    return star.life > 0;
                }
                return true;
            });
        });
    }
    
    // Performance monitoring
    setPerformanceMode(mode) {
        this.performanceMode = mode;
        switch (mode) {
            case 'reduced':
                this.updateFrequency = 2;
                break;
            case 'minimal':
                this.updateFrequency = 3;
                break;
            default:
                this.updateFrequency = 1;
        }
    }
    
    // Get current state for debugging
    getState() {
        return {
            starCount: this.starLayers.reduce((total, layer) => total + layer.stars.length, 0),
            nebulaCount: this.nebulaClouds.length,
            shootingStarCount: this.shootingStars.length,
            time: this.time,
            performanceMode: this.performanceMode,
            updateFrequency: this.updateFrequency
        };
    }
}

// Export for use in other modules
window.BackgroundSystem = BackgroundSystem;
