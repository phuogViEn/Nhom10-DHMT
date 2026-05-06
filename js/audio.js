// ===== AUDIO SYNTHESIZER =====
// Uses Web Audio API to generate synthetic sounds without needing external files

class AudioSynthesizer {
    constructor() {
        this.ctx = null;
        this.bgmOsc = null;
        this.bgmGain = null;
        this.bgmPlaying = false;
        this.masterVolume = 0.5; // Master volume 0.0 to 1.0
        
        // Wait for user interaction to initialize AudioContext
        const initAudio = () => {
            if (!this.ctx) {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            document.removeEventListener('click', initAudio);
            document.removeEventListener('keydown', initAudio);
        };
        document.addEventListener('click', initAudio);
        document.addEventListener('keydown', initAudio);
    }

    setVolume(v) {
        this.masterVolume = Math.max(0, Math.min(1, parseFloat(v)));
        if (this.bgmGain) {
            this.bgmGain.gain.setValueAtTime(0.05 * this.masterVolume, this.ctx.currentTime);
        }
    }

    _playTone(freq, type, duration, vol, fadeOut = true) {
        if (!this.ctx || this.masterVolume === 0) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        const finalVol = vol * this.masterVolume;
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(finalVol, this.ctx.currentTime);
        if (fadeOut) {
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        }
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playClick() {
        this._playTone(600, 'sine', 0.1, 0.08);
    }

    playBet() {
        this._playTone(800, 'sine', 0.1, 0.08);
        setTimeout(() => this._playTone(1200, 'sine', 0.15, 0.08), 50);
    }

    playEnterGame() {
        if (!this.ctx || this.masterVolume === 0) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.10 * this.masterVolume, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
    }

    playWin() {
        if (!this.ctx || this.masterVolume === 0) return;
        const notes = [440, 554.37, 659.25, 880]; // A major arpeggio
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 'sine', 0.4, 0.10), i * 100);
        });
    }

    playLose() {
        if (!this.ctx || this.masterVolume === 0) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.5);
        
        gain.gain.setValueAtTime(0.10 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
    }

    playSpin() {
        this._playTone(200, 'triangle', 0.1, 0.08);
    }
    
    playDeal() {
        // Quick short noise for card deal
        this._playTone(800, 'sine', 0.05, 0.08);
    }
    
    playRouletteSpin() {
        if (!this.ctx || this.masterVolume === 0) return;
        // Trilling sound for roulette
        for(let i=0; i<15; i++) {
            setTimeout(() => this._playTone(300 + (Math.random() * 200), 'triangle', 0.05, 0.08), i * 150);
        }
    }
    
    playDiceRoll() {
        if (!this.ctx || this.masterVolume === 0) return;
        // Clack clack sound
        setTimeout(() => this._playTone(600, 'triangle', 0.03, 0.08), 0);
        setTimeout(() => this._playTone(400, 'triangle', 0.05, 0.08), 100);
        setTimeout(() => this._playTone(500, 'triangle', 0.04, 0.08), 250);
    }

    toggleBGM() {
        if (!this.ctx) return;
        if (this.bgmPlaying) {
            if (this.bgmGain) {
                this.bgmGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1);
                setTimeout(() => {
                    if (this.bgmOsc) this.bgmOsc.stop();
                    this.bgmPlaying = false;
                }, 1000);
            }
        } else {
            if (this.masterVolume === 0) return;
            this.bgmOsc = this.ctx.createOscillator();
            this.bgmGain = this.ctx.createGain();
            
            // Generate a subtle low drone
            this.bgmOsc.type = 'sine';
            this.bgmOsc.frequency.setValueAtTime(100, this.ctx.currentTime);
            
            this.bgmGain.gain.setValueAtTime(0, this.ctx.currentTime);
            this.bgmGain.gain.linearRampToValueAtTime(0.05 * this.masterVolume, this.ctx.currentTime + 2); // very quiet
            
            this.bgmOsc.connect(this.bgmGain);
            this.bgmGain.connect(this.ctx.destination);
            
            this.bgmOsc.start();
            this.bgmPlaying = true;
            
            // Slight modulation
            setInterval(() => {
                if (this.bgmPlaying && this.bgmOsc) {
                    const nextFreq = 95 + Math.random() * 10;
                    this.bgmOsc.frequency.linearRampToValueAtTime(nextFreq, this.ctx.currentTime + 2);
                }
            }, 3000);
        }
    }
}

window.AudioFX = new AudioSynthesizer();
