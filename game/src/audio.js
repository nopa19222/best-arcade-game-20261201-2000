// Synthesized sound for AETHER BLOOM — WebAudio oscillators only, no files.
// Every effect is a tiny envelope so the game stays silent until the first
// user gesture, then answers in the same frame as the action.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.master);
      osc.start(t); osc.stop(t + dur + 0.02);
    } catch { /* sound is decoration, never fatal */ }
  }

  shoot() { this._tone(720, 0.07, 'square', 0.10, 320); }
  enemyHit() { this._tone(240, 0.06, 'triangle', 0.12, 140); }
  enemyDie() { this._tone(420, 0.22, 'sawtooth', 0.16, 60); }
  playerHit() { this._tone(180, 0.4, 'sawtooth', 0.22, 40); }
  orbPickup() { this._tone(980, 0.09, 'sine', 0.14, 1560); }
  powerup() { this._tone(520, 0.16, 'sine', 0.16, 1040); this._tone(780, 0.2, 'sine', 0.12, 1560); }
  bloomReady() { this._tone(660, 0.3, 'sine', 0.14, 1320); }
  bloomBurst() { this._tone(140, 0.6, 'sawtooth', 0.22, 900); this._tone(880, 0.5, 'sine', 0.12, 220); }
  waveClear() { [523, 659, 784].forEach((f, i) => setTimeout(() => this._tone(f, 0.18, 'sine', 0.14), i * 90)); }
  gameOver() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this._tone(f, 0.3, 'triangle', 0.16), i * 160)); }
  bossWarn() { this._tone(110, 0.5, 'sawtooth', 0.2, 55); }

  // A quiet two-bar bass pulse while playing; stepped from the game loop.
  musicTick(dt, playing) {
    if (!this.ctx || this.muted || !playing) return;
    this.musicTimer += dt;
    if (this.musicTimer < 0.22) return;
    this.musicTimer = 0;
    const bass = [55, 55, 65.4, 49, 55, 55, 82.4, 73.4];
    this._tone(bass[this.musicStep % bass.length], 0.2, 'triangle', 0.05);
    this.musicStep += 1;
  }
}
