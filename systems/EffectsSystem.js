// Effects System - handles visual effects including particles and screen effects
// OPTIMIZED VERSION for better performance
class EffectsSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.screenEffects = [];
        
        // Screen shake state
        this.screenShake = {
            active: false,
            intensity: 0,
            duration: 0,
            elapsed: 0
        };
        
        // Particle pool for performance (REDUCED from 200 to 120)
        this.particlePool = [];
        this.maxParticles = 120;
        
        // Performance optimization: batch rendering arrays
        this.batchRenderData = {
            positions: [],
            colors: [],
            sizes: [],
            alphas: []
        };
        
        // Performance monitoring
        this.performanceMode = 'normal'; // normal, reduced, minimal
        this.frameTime = 0;
        this.lastFrameTime = performance.now();
        
        // Initialize particle pool
        this.initializeParticlePool();
    }
    
    initializeParticlePool() {
        for (let i = 0; i < this.maxParticles; i++) {
            this.particlePool.push(this.createParticle(0, 0, '#fff', 0, 0, 0));
        }
    }
    
    createParticle(x, y, color, vx, vy, life) {
        return {
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            color: color,
            life: life,
            maxLife: life,
            size: Math.random() * 2 + 0.5, // Reduced size range
            gravity: 0.1,
            friction: 0.98,
            active: false
        };
    }
    
    getParticleFromPool() {
        for (let particle of this.particlePool) {
            if (!particle.active) {
                return particle;
            }
        }
        return null; // Pool exhausted
    }
    
    // Adaptive particle count based on performance
    getAdaptiveParticleCount(baseCount) {
        switch (this.performanceMode) {
            case 'reduced': return Math.floor(baseCount * 0.6);
            case 'minimal': return Math.floor(baseCount * 0.3);
            default: return baseCount;
        }
    }
    
    // Create brick destruction effect (OPTIMIZED)
    createBrickDestroyEffect(x, y, width, height, brickType) {
        const colors = {
            red: ['#FF4444', '#FF6666'],
            orange: ['#FF8844', '#FFAA66'],
            yellow: ['#FFFF44', '#FFFF66'],
            green: ['#44FF44', '#66FF66']
        };
        
        const brickColors = colors[brickType] || colors.red;
        const baseParticleCount = 12; // Reduced from 15-25
        const particleCount = this.getAdaptiveParticleCount(baseParticleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.getParticleFromPool();
            if (!particle) break;
            
            // Random position within brick
            particle.x = x + Math.random() * width;
            particle.y = y + Math.random() * height;
            
            // Random velocity (explosion pattern)
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 3; // Reduced speed range
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed - Math.random() * 1.5;
            
            // Random color from brick palette
            particle.color = brickColors[Math.floor(Math.random() * brickColors.length)];
            
            // Shorter life for better performance
            particle.life = particle.maxLife = 20 + Math.random() * 15; // Reduced from 30-50
            particle.size = 0.8 + Math.random() * 1.5; // Smaller particles
            particle.active = true;
        }
        
        // Reduced sparks for performance
        if (this.performanceMode === 'normal') {
            this.createSparks(x + width / 2, y + height / 2, brickType);
        }
    }
    
    // Create spark effects (OPTIMIZED)
    createSparks(x, y, brickType) {
        const baseSparkCount = 3; // Reduced from 5-10
        const sparkCount = this.getAdaptiveParticleCount(baseSparkCount);
        
        for (let i = 0; i < sparkCount; i++) {
            const particle = this.getParticleFromPool();
            if (!particle) break;
            
            particle.x = x + (Math.random() - 0.5) * 15; // Reduced spread
            particle.y = y + (Math.random() - 0.5) * 15;
            
            // Fast, short-lived sparks
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 3; // Reduced speed
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed;
            
            particle.color = '#FFFFFF';
            particle.life = particle.maxLife = 8 + Math.random() * 6; // Shorter life
            particle.size = 0.5 + Math.random() * 1;
            particle.gravity = 0.05;
            particle.active = true;
        }
    }
    
    // Create power-up collection effect (OPTIMIZED)
    createPowerUpEffect(x, y) {
        const baseParticleCount = 8; // Reduced from 12
        const particleCount = this.getAdaptiveParticleCount(baseParticleCount);
        const colors = ['#FFD700', '#FFA500', '#FFFF00', '#FFFFFF'];
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.getParticleFromPool();
            if (!particle) break;
            
            particle.x = x;
            particle.y = y;
            
            // Circular burst pattern
            const angle = (i / particleCount) * Math.PI * 2;
            const speed = 1.5 + Math.random() * 1.5; // Reduced speed
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed;
            
            particle.color = colors[Math.floor(Math.random() * colors.length)];
            particle.life = particle.maxLife = 20 + Math.random() * 10; // Shorter life
            particle.size = 1 + Math.random() * 1.5;
            particle.gravity = 0.02;
            particle.active = true;
        }
    }
    
    // Create boss hit effect (OPTIMIZED)
    createBossHitEffect(x, y) {
        const baseParticleCount = 12; // Reduced from 20
        const particleCount = this.getAdaptiveParticleCount(baseParticleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.getParticleFromPool();
            if (!particle) break;
            
            particle.x = x + (Math.random() - 0.5) * 30; // Reduced spread
            particle.y = y + (Math.random() - 0.5) * 30;
            
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 2; // Reduced speed
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed;
            
            particle.color = Math.random() > 0.5 ? '#FF0000' : '#FF4444';
            particle.life = particle.maxLife = 15 + Math.random() * 10; // Shorter life
            particle.size = 1.5 + Math.random() * 2;
            particle.active = true;
        }
        
        // Add screen shake
        this.addScreenShake(6, 150); // Reduced intensity and duration
    }
    
    // Screen shake effect
    addScreenShake(intensity, duration) {
        this.screenShake.active = true;
        this.screenShake.intensity = intensity;
        this.screenShake.duration = duration;
        this.screenShake.elapsed = 0;
    }
    
    // Update all effects (OPTIMIZED)
    update() {
        // Performance monitoring
        const currentTime = performance.now();
        this.frameTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;
        
        // Adaptive performance mode
        if (this.frameTime > 20) { // > 50fps
            this.performanceMode = 'reduced';
        } else if (this.frameTime > 25) { // > 40fps
            this.performanceMode = 'minimal';
        } else if (this.frameTime < 16) { // < 60fps
            this.performanceMode = 'normal';
        }
        
        this.updateParticles();
        this.updateScreenShake();
    }
    
    updateParticles() {
        // Optimized particle update - single loop
        for (let particle of this.particlePool) {
            if (!particle.active) continue;
            
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Apply gravity and friction
            particle.vy += particle.gravity;
            particle.vx *= particle.friction;
            particle.vy *= particle.friction;
            
            // Update life
            particle.life--;
            
            // Deactivate if life expired or off screen (expanded bounds for performance)
            if (particle.life <= 0 || 
                particle.x < -20 || particle.x > this.canvas.width + 20 ||
                particle.y > this.canvas.height + 20) {
                particle.active = false;
            }
        }
    }
    
    updateScreenShake() {
        if (!this.screenShake.active) return;
        
        this.screenShake.elapsed += 16; // Assume 60fps
        
        if (this.screenShake.elapsed >= this.screenShake.duration) {
            this.screenShake.active = false;
            this.screenShake.intensity = 0;
        } else {
            // Decay intensity over time
            const progress = this.screenShake.elapsed / this.screenShake.duration;
            this.screenShake.intensity *= (1 - progress * 0.1);
        }
    }
    
    // Render all effects (HEAVILY OPTIMIZED)
    render(ctx) {
        // Apply screen shake
        if (this.screenShake.active) {
            const shakeX = (Math.random() - 0.5) * this.screenShake.intensity;
            const shakeY = (Math.random() - 0.5) * this.screenShake.intensity;
            ctx.save();
            ctx.translate(shakeX, shakeY);
        }
        
        this.renderParticlesBatched(ctx);
        
        // Restore context if screen shake was applied
        if (this.screenShake.active) {
            ctx.restore();
        }
    }
    
    // OPTIMIZED: Batch particle rendering for better performance
    renderParticlesBatched(ctx) {
        ctx.save();
        
        // Group particles by color for batch rendering
        const colorGroups = {};
        
        for (let particle of this.particlePool) {
            if (!particle.active) continue;
            
            const color = particle.color;
            if (!colorGroups[color]) {
                colorGroups[color] = [];
            }
            colorGroups[color].push(particle);
        }
        
        // Render each color group in batch
        for (const color in colorGroups) {
            const particles = colorGroups[color];
            ctx.fillStyle = color;
            
            for (const particle of particles) {
                const alpha = particle.life / particle.maxLife;
                ctx.globalAlpha = alpha;
                
                // Use fillRect for better performance than arc
                const size = particle.size;
                ctx.fillRect(particle.x - size/2, particle.y - size/2, size, size);
            }
        }
        
        ctx.restore();
    }
    
    // Create level complete effect (OPTIMIZED)
    createLevelCompleteEffect() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const baseParticleCount = 30; // Reduced from 50
        const particleCount = this.getAdaptiveParticleCount(baseParticleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.getParticleFromPool();
            if (!particle) break;
            
            particle.x = centerX;
            particle.y = centerY;
            
            const angle = (i / particleCount) * Math.PI * 2;
            const speed = 2 + Math.random() * 3; // Reduced speed
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed;
            
            const colors = ['#FFD700', '#FFA500', '#FFFF00', '#FF69B4', '#00FFFF'];
            particle.color = colors[Math.floor(Math.random() * colors.length)];
            particle.life = particle.maxLife = 40 + Math.random() * 20; // Shorter life
            particle.size = 1.5 + Math.random() * 2;
            particle.gravity = 0.05;
            particle.active = true;
        }
    }
    
    // Clear all effects
    clearAllEffects() {
        for (let particle of this.particlePool) {
            particle.active = false;
        }
        this.screenShake.active = false;
    }
    
    // Get active particle count (for debugging)
    getActiveParticleCount() {
        return this.particlePool.filter(p => p.active).length;
    }
    
    // Get performance info
    getPerformanceInfo() {
        return {
            frameTime: this.frameTime.toFixed(2),
            fps: (1000 / this.frameTime).toFixed(1),
            performanceMode: this.performanceMode,
            activeParticles: this.getActiveParticleCount(),
            maxParticles: this.maxParticles
        };
    }
}

// Export for use in other modules
window.EffectsSystem = EffectsSystem;
