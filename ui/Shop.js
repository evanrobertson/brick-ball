// Shop UI module - handles shop interface and purchasing
class Shop {
    constructor(gameState, aiSystem) {
        this.gameState = gameState;
        this.aiSystem = aiSystem;
        this.isVisible = false;
        this.isInGameMode = false; // Track if we're in in-game shop mode
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Listen for level complete events
        this.gameState.on('levelComplete', () => {
            this.show();
        });
        
        // Listen for state changes to show/hide in-game shop button
        this.gameState.on('stateChanged', (newState) => {
            this.updateInGameShopButton(newState);
        });
        
        // Make shop functions globally available
        window.buyPowerUp = (type) => this.buyPowerUp(type);
        window.continueToNextLevel = () => this.continueToNextLevel();
        
        // Initialize button visibility after a short delay
        setTimeout(() => {
            this.updateInGameShopButton(this.gameState.getState());
        }, 200);
    }
    
    updateInGameShopButton(gameState) {
        const button = document.getElementById('inGameShopButton');
        if (button) {
            // Show button only when ball is ready to launch (waiting state)
            if (gameState === 'waiting') {
                button.style.display = 'block';
                console.log('Shop button shown - waiting state');
            } else {
                button.style.display = 'none';
                console.log('Shop button hidden - state:', gameState);
            }
        }
    }
    
    show() {
        console.log('Opening between-level shop');
        this.isInGameMode = false;
        this.gameState.setState('shop');
        this.updateShopDisplay();
        this.updateShopMode();
        document.getElementById('shop').style.display = 'block';
        this.isVisible = true;
    }
    
    showInGame() {
        console.log('Opening in-game shop');
        
        // Validate current state
        if (this.isVisible) {
            console.log('Shop already visible, ignoring request');
            return;
        }
        
        if (this.gameState.getState() !== 'waiting') {
            console.log('Cannot open shop - not in waiting state:', this.gameState.getState());
            return;
        }
        
        this.isInGameMode = true;
        this.gameState.setState('inGameShop');
        this.updateShopDisplay();
        this.updateShopMode();
        document.getElementById('shop').style.display = 'block';
        this.isVisible = true;
    }
    
    hide() {
        document.getElementById('shop').style.display = 'none';
        this.isVisible = false;
        // Don't reset isInGameMode here - let specific hide methods handle it
    }
    
    hideInGame() {
        console.log('Closing in-game shop');
        
        // Close shop display
        document.getElementById('shop').style.display = 'none';
        this.isVisible = false;
        
        // Reset in-game mode flag
        this.isInGameMode = false;
        
        // Ensure we return to waiting state so ball can be launched
        this.gameState.setState('waiting');
        
        // Immediately update the shop button visibility
        this.updateInGameShopButton('waiting');
        
        console.log('In-game shop closed, returned to waiting state');
    }
    
    hideBetweenLevel() {
        console.log('Closing between-level shop');
        
        // Close shop display
        document.getElementById('shop').style.display = 'none';
        this.isVisible = false;
        
        // Reset in-game mode flag
        this.isInGameMode = false;
        
        console.log('Between-level shop closed');
    }
    
    updateShopMode() {
        const shopMessage = document.getElementById('shopMessage');
        const continueButton = document.getElementById('continueButton');
        const closeShopButton = document.getElementById('closeShopButton');
        
        // Add null checks
        if (!shopMessage || !continueButton || !closeShopButton) {
            console.log('Shop mode elements not found, skipping update');
            return;
        }
        
        if (this.isInGameMode) {
            // In-game shop mode
            shopMessage.innerHTML = `Level ${this.gameState.level} - Mid-Game Shop | Money: $${this.gameState.money}`;
            continueButton.style.display = 'none';
            closeShopButton.style.display = 'inline-block';
        } else {
            // Between-level shop mode
            shopMessage.innerHTML = `Level <span id="shopLevel">${this.gameState.level}</span> Complete! You earned $<span id="shopMoney">${this.gameState.money}</span>`;
            continueButton.style.display = 'inline-block';
            closeShopButton.style.display = 'none';
        }
    }
    
    updateShopDisplay() {
        // Update level and money display with null checks
        const shopLevel = document.getElementById('shopLevel');
        const shopMoney = document.getElementById('shopMoney');
        
        if (shopLevel) {
            shopLevel.textContent = this.gameState.level;
        }
        if (shopMoney) {
            shopMoney.textContent = this.gameState.money;
        }
        
        // Update button states
        this.updateShopButtons();
    }
    
    updateShopButtons() {
        const extraLifeBtn = document.getElementById('buyExtraLife');
        const portalBtn = document.getElementById('buyPortal');
        const multiBallBtn = document.getElementById('buyMultiBall');
        
        // Add null checks to prevent errors
        if (!extraLifeBtn || !portalBtn || !multiBallBtn) {
            console.log('Shop buttons not found, skipping update');
            return;
        }
        
        // Apply AI-based pricing
        const extraLifePrice = this.aiSystem.getShopPricing('extraLife');
        const portalPrice = this.aiSystem.getShopPricing('portal');
        const multiBallPrice = this.aiSystem.getShopPricing('multiBall');
        
        // For in-game shop, allow multiple purchases (no level restrictions)
        const canBuyExtraLife = this.isInGameMode || !this.gameState.levelPurchases.extraLife;
        const canBuyPortal = this.isInGameMode || !this.gameState.levelPurchases.portal;
        const canBuyMultiBall = this.isInGameMode || !this.gameState.levelPurchases.multiBall;
        
        // Update button text and state
        if (!canBuyExtraLife) {
            extraLifeBtn.textContent = 'PURCHASED';
            extraLifeBtn.disabled = true;
            extraLifeBtn.className = 'purchased';
        } else {
            extraLifeBtn.textContent = `Buy for $${extraLifePrice}`;
            extraLifeBtn.disabled = this.gameState.money < extraLifePrice;
            extraLifeBtn.className = '';
        }
        
        if (!canBuyPortal) {
            portalBtn.textContent = 'PURCHASED';
            portalBtn.disabled = true;
            portalBtn.className = 'purchased';
        } else {
            portalBtn.textContent = `Buy for $${portalPrice}`;
            portalBtn.disabled = this.gameState.money < portalPrice;
            portalBtn.className = '';
        }
        
        if (!canBuyMultiBall) {
            multiBallBtn.textContent = 'PURCHASED';
            multiBallBtn.disabled = true;
            multiBallBtn.className = 'purchased';
        } else {
            multiBallBtn.textContent = `Buy for $${multiBallPrice}`;
            multiBallBtn.disabled = this.gameState.money < multiBallPrice;
            multiBallBtn.className = '';
        }
    }
    
    buyPowerUp(type) {
        const price = this.aiSystem.getShopPricing(type);
        
        // For in-game shop, allow multiple purchases
        const canPurchase = this.isInGameMode || !this.gameState.levelPurchases[type];
        
        if (this.gameState.money >= price && canPurchase) {
            this.gameState.money -= price;
            
            if (this.isInGameMode) {
                // Apply power-up immediately for in-game purchases
                this.applyPowerUpImmediately(type);
            } else {
                // Store for next level (existing behavior)
                this.gameState.purchasedPowerUps[type] = true;
                this.gameState.levelPurchases[type] = true; // Mark as purchased this level
            }
            
            // Apply immediate effect for extra life (both modes)
            if (type === 'extraLife') {
                this.gameState.addLife();
            }
            
            this.gameState.emit('moneyChanged', this.gameState.money);
            this.updateShopButtons();
        }
    }
    
    applyPowerUpImmediately(type) {
        switch (type) {
            case 'portal':
                this.gameState.specialPowerUps.portalActive = true;
                console.log('Portal activated for current ball!');
                break;
            case 'multiBall':
                // Apply multi-ball immediately if ball is on paddle
                if (window.game && window.game.ball) {
                    const ball = window.game.ball;
                    const paddle = window.game.paddle;
                    
                    // Check if we can apply multi-ball immediately
                    const canApplyNow = ball.ball.onPaddle || 
                                       (ball.balls.length > 0 && ball.balls.some(b => b.onPaddle));
                    
                    if (canApplyNow) {
                        // Apply multi-ball immediately
                        ball.createMultiBalls(paddle);
                        console.log('Multi-Ball activated immediately!');
                    } else {
                        // Set flag for next ball reset
                        this.gameState.specialPowerUps.multiBallActive = true;
                        console.log('Multi-Ball will activate when ball resets!');
                    }
                } else {
                    this.gameState.specialPowerUps.multiBallActive = true;
                    console.log('Multi-Ball will activate when ball resets!');
                }
                break;
            case 'extraLife':
                // Already handled above
                console.log('Extra life added!');
                break;
        }
    }
    
    continueToNextLevel() {
        this.hideBetweenLevel();
        
        // Advance to next level
        this.gameState.nextLevel();
        
        // Apply purchased power-ups
        if (this.gameState.purchasedPowerUps.portal) {
            this.gameState.specialPowerUps.portalActive = true;
            this.gameState.purchasedPowerUps.portal = false; // One-time use
        }
        
        if (this.gameState.purchasedPowerUps.multiBall) {
            this.gameState.specialPowerUps.multiBallActive = true;
            this.gameState.purchasedPowerUps.multiBall = false; // One-time use
        }
        
        // Reset purchased flags (except extraLife which was applied immediately)
        this.gameState.purchasedPowerUps.extraLife = false;
        
        // Emit event for game engine to handle level transition
        this.gameState.emit('nextLevelReady');
    }
}

// Export for use in other modules
window.Shop = Shop;
