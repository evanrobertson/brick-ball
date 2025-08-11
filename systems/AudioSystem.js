// Audio System - handles all game audio including chiptune music and sound effects
class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.isMuted = false;
        this.isInitialized = false;
        
        // Music state
        this.backgroundMusic = null;
        this.musicPlaying = false;
        
        // Sound effect cache
        this.soundCache = new Map();
        
        // Initialize audio context (requires user interaction)
        this.initializeAudio();
    }
    
    async initializeAudio() {
        try {
            // Create audio context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Create gain nodes for volume control
            this.masterGain = this.audioContext.createGain();
            this.musicGain = this.audioContext.createGain();
            this.sfxGain = this.audioContext.createGain();
            
            // Connect gain nodes
            this.musicGain.connect(this.masterGain);
            this.sfxGain.connect(this.masterGain);
            this.masterGain.connect(this.audioContext.destination);
            
            // Set initial volumes
            this.masterGain.gain.value = 0.7;
            this.musicGain.gain.value = 0.4;
            this.sfxGain.gain.value = 0.6;
            
            this.isInitialized = true;
            console.log('🎵 Audio System initialized');
            
        } catch (error) {
            console.warn('Audio not supported:', error);
        }
    }
    
    // Resume audio context (required after user interaction)
    async resumeAudio() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }
    
    // Create chiptune-style oscillator sound
    createChiptuneSound(frequency, duration, type = 'square', envelope = null) {
        if (!this.isInitialized || this.isMuted) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.sfxGain);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        // Apply envelope or default
        const now = this.audioContext.currentTime;
        if (envelope) {
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(envelope.attack, now + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(envelope.sustain, now + envelope.decay);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
        } else {
            gainNode.gain.setValueAtTime(0.3, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
        }
        
        oscillator.start(now);
        oscillator.stop(now + duration);
        
        return { oscillator, gainNode };
    }
    
    // Play brick destruction sound based on brick type
    playBrickDestroy(brickType) {
        if (!this.isInitialized || this.isMuted) return;
        
        const frequencies = {
            red: 220,    // A3
            orange: 277, // C#4
            yellow: 330, // E4
            green: 440   // A4
        };
        
        const frequency = frequencies[brickType] || 330;
        
        // Create a quick burst sound with pitch bend
        this.createChiptuneSound(frequency, 0.15, 'square', {
            attack: 0.4,
            decay: 0.05,
            sustain: 0.2
        });
        
        // Add a second harmonic for richness
        setTimeout(() => {
            this.createChiptuneSound(frequency * 2, 0.1, 'triangle', {
                attack: 0.2,
                decay: 0.03,
                sustain: 0.1
            });
        }, 20);
    }
    
    // Play ball bounce sound
    playBallBounce(surface = 'paddle') {
        if (!this.isInitialized || this.isMuted) return;
        
        const frequencies = {
            paddle: 440,  // A4
            wall: 330,    // E4
            brick: 550    // C#5
        };
        
        const frequency = frequencies[surface] || 440;
        this.createChiptuneSound(frequency, 0.08, 'triangle');
    }
    
    // Play power-up collection sound
    playPowerUpCollect() {
        if (!this.isInitialized || this.isMuted) return;
        
        // Ascending arpeggio
        const notes = [440, 554, 659, 880]; // A4, C#5, E5, A5
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.createChiptuneSound(freq, 0.15, 'triangle');
            }, index * 50);
        });
    }
    
    // Play boss battle sound effects
    playBossHit() {
        if (!this.isInitialized || this.isMuted) return;
        
        // Deep impact sound
        this.createChiptuneSound(110, 0.3, 'sawtooth', {
            attack: 0.8,
            decay: 0.1,
            sustain: 0.3
        });
    }
    
    playBossDefeat() {
        if (!this.isInitialized || this.isMuted) return;
        
        // Victory fanfare
        const melody = [440, 554, 659, 880, 1108]; // A4, C#5, E5, A5, C#6
        melody.forEach((freq, index) => {
            setTimeout(() => {
                this.createChiptuneSound(freq, 0.4, 'square');
            }, index * 100);
        });
    }
    
    // Play level complete sound
    playLevelComplete() {
        if (!this.isInitialized || this.isMuted) return;
        
        // Triumphant chord progression
        const chords = [
            [440, 554, 659],  // A major
            [493, 622, 740],  // B major
            [523, 659, 784]   // C major
        ];
        
        chords.forEach((chord, chordIndex) => {
            chord.forEach((freq, noteIndex) => {
                setTimeout(() => {
                    this.createChiptuneSound(freq, 0.6, 'triangle');
                }, chordIndex * 200 + noteIndex * 10);
            });
        });
    }
    
    // Play game over sound
    playGameOver() {
        if (!this.isInitialized || this.isMuted) return;
        
        // Descending sad melody
        const notes = [440, 415, 392, 370, 349]; // A4 down to F4
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.createChiptuneSound(freq, 0.5, 'sawtooth');
            }, index * 150);
        });
    }
    
    // Background music system
    startBackgroundMusic() {
        if (!this.isInitialized || this.isMuted || this.musicPlaying) return;
        
        this.musicPlaying = true;
        this.playBackgroundLoop();
    }
    
    playBackgroundLoop() {
        if (!this.musicPlaying || this.isMuted) return;
        
        // Simple chiptune melody loop
        const melody = [
            { freq: 330, duration: 0.25 }, // E4
            { freq: 370, duration: 0.25 }, // F#4
            { freq: 415, duration: 0.25 }, // G#4
            { freq: 440, duration: 0.5 },  // A4
            { freq: 370, duration: 0.25 }, // F#4
            { freq: 330, duration: 0.25 }, // E4
            { freq: 277, duration: 0.5 },  // C#4
            { freq: 330, duration: 0.5 }   // E4
        ];
        
        let currentTime = 0;
        melody.forEach((note, index) => {
            setTimeout(() => {
                if (this.musicPlaying && !this.isMuted) {
                    this.createChiptuneSound(note.freq, note.duration, 'triangle', {
                        attack: 0.1,
                        decay: 0.05,
                        sustain: 0.05
                    });
                }
            }, currentTime * 1000);
            currentTime += note.duration;
        });
        
        // Loop the melody
        setTimeout(() => {
            if (this.musicPlaying) {
                this.playBackgroundLoop();
            }
        }, currentTime * 1000);
    }
    
    stopBackgroundMusic() {
        this.musicPlaying = false;
    }
    
    // Mute/unmute functionality
    toggleMute() {
        this.isMuted = !this.isMuted;
        
        if (this.isInitialized) {
            this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
        }
        
        if (this.isMuted) {
            this.stopBackgroundMusic();
        } else {
            this.startBackgroundMusic();
        }
        
        return this.isMuted;
    }
    
    setMute(muted) {
        this.isMuted = muted;
        
        if (this.isInitialized) {
            this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
        }
        
        if (this.isMuted) {
            this.stopBackgroundMusic();
        } else {
            this.startBackgroundMusic();
        }
    }
    
    // Volume controls
    setMasterVolume(volume) {
        if (this.isInitialized && !this.isMuted) {
            this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
        }
    }
    
    setMusicVolume(volume) {
        if (this.isInitialized) {
            this.musicGain.gain.value = Math.max(0, Math.min(1, volume));
        }
    }
    
    setSfxVolume(volume) {
        if (this.isInitialized) {
            this.sfxGain.gain.value = Math.max(0, Math.min(1, volume));
        }
    }
    
    // Get current state
    getState() {
        return {
            isInitialized: this.isInitialized,
            isMuted: this.isMuted,
            musicPlaying: this.musicPlaying
        };
    }
}

// Export for use in other modules
window.AudioSystem = AudioSystem;
