// AETHER BLOOM — game state, loop, scoring, combo and the bloom burst.
// One rule in ten seconds: fly, shoot the Shade, gather the Bloom. Risk
// pays: diving low for orbs feeds the combo and the bloom meter.

import { CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER, SCORING, ENEMY_TYPES } from './config.js';
import { InputState } from './input.js';
import { SoundBank } from './audio.js';
import { Renderer } from './render.js';
import { WaveDirector } from './waves.js';
import { updateEnemy } from './enemies.js';
import { makePowerup, updatePowerup, applyPowerup, tickPowerupTimers, rollPowerupKind } from './powerups.js';
import { circlesHit, clampToArena } from './collisions.js';

export class Game {
  constructor(canvas, hud) {
    this.canvas = canvas;
    this.hud = hud;
    this.input = new InputState(canvas);
    this.sound = new SoundBank();
    this.renderer = new Renderer(canvas);
    this.director = new WaveDirector(CANVAS_WIDTH, CANVAS_HEIGHT);
    this.mode = 'title';
    this.t = 0;
    this.shake = 0;
    this.bloomFlash = 0;
    this.reset();
    this.best = this._loadBest();
  }

  _loadBest() {
    try { return Number(window.localStorage.getItem('aether-bloom-best') || 0) || 0; } catch { return 0; }
  }

  _saveBest() {
    try { window.localStorage.setItem('aether-bloom-best', String(this.best)); } catch { /* hosted play may block storage */ }
  }

  reset() {
    this.player = {
      x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 90,
      r: PLAYER.radius, lives: PLAYER.startLives,
      bloom: 0, spread: 1, fireInterval: PLAYER.fireInterval,
      fireTimer: 0, invulnerable: 0, timers: {},
    };
    this.enemies = [];
    this.bullets = [];
    this.orbs = [];
    this.powerups = [];
    this.particles = [];
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.wave = 0;
    this.shake = 0;
    this.bloomFlash = 0;
    this.message = '';
    this.messageTimer = 0;
    this.director = new WaveDirector(CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  start() {
    this.reset();
    this.mode = 'playing';
    this.sound.unlock();
    this.director.startWave(1);
    this.wave = 1;
    this.showMessage('WAVE 1 — GATHER THE BLOOM');
    this._syncHud(true);
  }

  showMessage(text, seconds = 2.4) {
    this.message = text;
    this.messageTimer = seconds;
    this.hud.message.textContent = text;
    this.hud.message.style.opacity = '1';
  }

  addScore(base) {
    const gained = base * Math.max(1, this.combo);
    this.score += gained;
    return gained;
  }

  burst(x, y, color, n, speed = 160) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: 2 + Math.random() * 3, color,
        life: 0.5 + Math.random() * 0.4, maxLife: 0.9,
      });
    }
  }

  fireBullets() {
    const p = this.player;
    const aimX = this.input.mouseMoved ? this.input.mouseX : p.x;
    const aimY = this.input.mouseMoved ? this.input.mouseY : p.y - 200;
    const base = Math.atan2(aimY - p.y, aimX - p.x);
    const count = p.spread;
    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : (i - (count - 1) / 2) * 0.18;
      const a = base + offset;
      this.bullets.push({
        x: p.x + Math.cos(a) * 18, y: p.y + Math.sin(a) * 18,
        vx: Math.cos(a) * PLAYER.bulletSpeed, vy: Math.sin(a) * PLAYER.bulletSpeed,
        r: PLAYER.bulletRadius, friendly: true,
      });
    }
    this.sound.shoot();
  }

  spawnEnemyBullet(x, y, vx, vy, r) {
    this.bullets.push({ x, y, vx, vy, r, friendly: false });
  }

  killEnemy(e, award = true) {
    this.burst(e.x, e.y, e.color, e.kind === 'boss' ? 60 : 16, e.kind === 'boss' ? 260 : 160);
    this.sound.enemyDie();
    if (e.kind === 'boss') {
      this.shake = 0.6;
      this.showMessage('THORN QUEEN DOWN! +' + SCORING.bossBonus);
      this.addScore(SCORING.bossBonus);
      for (let i = 0; i < 5; i++) this.orbs.push({ x: e.x + (Math.random() - 0.5) * 120, y: e.y + (Math.random() - 0.5) * 60, r: 8, vy: 40, phase: Math.random() * 10 });
      for (let i = 0; i < 3; i++) this.powerups.push(makePowerup(rollPowerupKind(), e.x + (i - 1) * 50, e.y));
      return;
    }
    if (award) {
      if (this.comboTimer > 0) this.combo = Math.min(SCORING.comboMax, this.combo + 1);
      else this.combo = 1;
      this.comboTimer = SCORING.comboWindowSeconds;
      this.addScore(e.score);
      this.player.bloom = Math.min(100, this.player.bloom + SCORING.bloomChargePerKill);
      const def = ENEMY_TYPES[e.kind];
      if (Math.random() < def.orbChance) {
        this.orbs.push({ x: e.x, y: e.y, r: 8, vy: 46, phase: Math.random() * 10 });
      }
      if (Math.random() < def.powerChance) {
        this.powerups.push(makePowerup(rollPowerupKind(), e.x, e.y));
      }
    }
  }

  bloomBurst() {
    const p = this.player;
    if (p.bloom < 100 || this.mode !== 'playing') return;
    p.bloom = 0;
    this.bloomFlash = 1;
    this.shake = 0.5;
    this.sound.bloomBurst();
    this.bullets = this.bullets.filter((b) => b.friendly);
    for (const e of [...this.enemies]) {
      e.hp -= 12;
      e.flash = 0.2;
      if (e.hp <= 0) this.killEnemy(e);
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);
    this.showMessage('BLOOM BURST!');
  }

  damagePlayer() {
    const p = this.player;
    if (p.invulnerable > 0 || this.mode !== 'playing') return;
    if (p.timers.shield) {
      delete p.timers.shield;
      p.invulnerable = 1.2;
      this.burst(p.x, p.y, '#4dd8ff', 18);
      this.showMessage('SHIELD ABSORBED THE HIT');
      this.sound.playerHit();
      return;
    }
    p.lives -= 1;
    p.invulnerable = PLAYER.invulnerableSeconds;
    this.combo = 0; this.comboTimer = 0;
    this.shake = 0.7;
    this.burst(p.x, p.y, '#ff5d8f', 30, 260);
    this.sound.playerHit();
    if (p.lives <= 0) this.gameOver();
  }

  gameOver() {
    this.mode = 'gameover';
    this.messageTimer = 0;
    this.hud.message.style.opacity = '0';
    if (this.score > this.best) { this.best = this.score; this._saveBest(); }
    this.sound.gameOver();
    this.hud.finalScore.textContent = this.score.toLocaleString('en-US');
    this.hud.finalWave.textContent = String(this.wave);
    this.hud.bestScore.textContent = this.best.toLocaleString('en-US');
    this._syncHud(true);
  }

  update(dt) {
    this.t += dt;
    if (this.mode === 'title' || this.mode === 'gameover') {
      this._updateParticles(dt);
      return;
    }
    if (this.mode === 'paused') return;

    const p = this.player;
    if (this.messageTimer > 0) {
      this.messageTimer -= dt;
      if (this.messageTimer <= 0) this.hud.message.style.opacity = '0';
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (p.invulnerable > 0) p.invulnerable -= dt;
    if (this.shake > 0) this.shake -= dt;
    if (this.bloomFlash > 0) this.bloomFlash -= dt * 1.8;
    tickPowerupTimers(p, dt);
    this.sound.musicTick(dt, true);

    // movement — answers in the same frame
    const mx = this.input.moveX, my = this.input.moveY;
    const len = Math.hypot(mx, my) || 1;
    p.x += (mx / len) * PLAYER.speed * dt;
    p.y += (my / len) * PLAYER.speed * dt;
    clampToArena(p, CANVAS_WIDTH, CANVAS_HEIGHT, 20);

    // firing
    p.fireTimer -= dt;
    if (this.input.firing && p.fireTimer <= 0) {
      p.fireTimer = p.fireInterval;
      this.fireBullets();
    }

    // bloom trigger: E or B or double-click handled by main.js via input.pressed
    if (this.input.pressed('e') || this.input.pressed('b')) this.bloomBurst();
    if (this.input.pressed('p') || this.input.pressed('escape')) { this.mode = 'paused'; this._syncHud(true); return; }

    // waves
    const spawned = this.director.update(dt, this.enemies.length);
    this.enemies.push(...spawned);
    if (this.director.wave !== this.wave && this.director.wave > 0) {
      this.wave = this.director.wave;
      if (this.director.bossWave) {
        this.showMessage('WAVE ' + this.wave + ' — THE THORN QUEEN', 3);
        this.sound.bossWarn();
      } else {
        this.showMessage('WAVE ' + this.wave);
      }
    }
    if (this.director.cleared && this.enemies.length === 0 && this.director.betweenWaves <= 0) {
      const bonus = SCORING.waveClearBonus * this.wave;
      this.score += bonus;
      this.showMessage('WAVE ' + this.wave + ' CLEAR  +' + bonus);
      this.sound.waveClear();
      this.director.beginBreak(3);
    }

    // enemies
    for (const e of this.enemies) {
      updateEnemy(e, dt, p, CANVAS_WIDTH, CANVAS_HEIGHT, (x, y, vx, vy, r) => this.spawnEnemyBullet(x, y, vx, vy, r));
    }
    this.enemies = this.enemies.filter((e) => !(e.y > CANVAS_HEIGHT + 90 || e.x < -130 || e.x > CANVAS_WIDTH + 130));

    // bullets
    for (const b of this.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
    this.bullets = this.bullets.filter((b) => b.x > -30 && b.x < CANVAS_WIDTH + 30 && b.y > -30 && b.y < CANVAS_HEIGHT + 30);

    // player bullets vs enemies
    for (const b of this.bullets) {
      if (!b.friendly) continue;
      for (const e of this.enemies) {
        if (e.hp > 0 && circlesHit({ x: b.x, y: b.y, r: b.r }, { x: e.x, y: e.y, r: e.radius * 0.9 })) {
          e.hp -= 1;
          e.flash = 0.12;
          b.dead = true;
          this.sound.enemyHit();
          if (e.hp <= 0) this.killEnemy(e);
          break;
        }
      }
    }
    this.bullets = this.bullets.filter((b) => !b.dead);
    this.enemies = this.enemies.filter((e) => e.hp > 0);

    // enemy bullets vs player
    for (const b of this.bullets) {
      if (b.friendly) continue;
      if (circlesHit({ x: b.x, y: b.y, r: b.r }, { x: p.x, y: p.y, r: p.r })) {
        b.dead = true;
        this.damagePlayer();
        break;
      }
    }
    this.bullets = this.bullets.filter((b) => !b.dead);

    // enemies vs player
    for (const e of this.enemies) {
      if (circlesHit({ x: e.x, y: e.y, r: e.radius * 0.85 }, { x: p.x, y: p.y, r: p.r })) {
        e.hp -= 2;
        e.flash = 0.15;
        if (e.hp <= 0) this.killEnemy(e);
        this.damagePlayer();
        break;
      }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);

    // orbs: drift, magnet pull, collect
    const magnetR = p.timers.magnet ? PLAYER.magnetBoostRadius : PLAYER.magnetRadius;
    for (const o of this.orbs) {
      const d = Math.hypot(p.x - o.x, p.y - o.y);
      if (d < magnetR) {
        const pull = p.timers.magnet ? 520 : 260;
        o.x += ((p.x - o.x) / (d || 1)) * pull * dt;
        o.y += ((p.y - o.y) / (d || 1)) * pull * dt;
      } else {
        o.y += o.vy * dt;
      }
      if (d < 30) {
        o.dead = true;
        this.addScore(SCORING.orb);
        const wasFull = p.bloom >= 100;
        p.bloom = Math.min(100, p.bloom + SCORING.bloomChargePerOrb);
        if (!wasFull && p.bloom >= 100) { this.sound.bloomReady(); this.showMessage('BLOOM READY — PRESS E'); }
        this.sound.orbPickup();
        this.burst(o.x, o.y, '#fff3b0', 6, 90);
      }
    }
    this.orbs = this.orbs.filter((o) => !o.dead && o.y < CANVAS_HEIGHT + 20);

    // power-ups
    for (const pu of this.powerups) {
      if (circlesHit({ x: pu.x, y: pu.y, r: pu.r }, { x: p.x, y: p.y, r: p.r + 6 })) {
        pu.dead = true;
        this.showMessage(applyPowerup(p, pu.kind) + '!');
        this.sound.powerup();
        this.burst(pu.x, pu.y, pu.color, 10, 120);
      }
    }
    this.powerups = this.powerups.filter((pu) => !pu.dead && !updatePowerup(pu, dt));

    this._updateParticles(dt);
    this._syncHud(false);
  }

  _updateParticles(dt) {
    for (const pt of this.particles) {
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= 0.98; pt.vy *= 0.98;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }

  _syncHud(force) {
    const p = this.player;
    const scoreText = this.score.toLocaleString('en-US');
    if (force || this.hud.score.textContent !== scoreText) this.hud.score.textContent = scoreText;
    const waveText = 'WAVE ' + Math.max(1, this.wave);
    if (force || this.hud.wave.textContent !== waveText) this.hud.wave.textContent = waveText;
    const hearts = '♥'.repeat(Math.max(0, p.lives)) + '♡'.repeat(Math.max(0, PLAYER.startLives - p.lives));
    if (force || this.hud.lives.textContent !== hearts) this.hud.lives.textContent = hearts;
    const bloomPct = Math.round(p.bloom) + '%';
    if (force || this.hud.bloomFill.style.width !== bloomPct) this.hud.bloomFill.style.width = bloomPct;
    const comboText = this.combo > 1 ? 'COMBO ×' + this.combo : '';
    if (this.hud.combo.textContent !== comboText) this.hud.combo.textContent = comboText;
    const active = Object.keys(p.timers).map((k) => k.toUpperCase() + ' ' + Math.ceil(p.timers[k]) + 's').join('  ');
    if (this.hud.timers.textContent !== active) this.hud.timers.textContent = active;
  }

  render() {
    const ctx = this.renderer.ctx;
    ctx.save();
    if (this.shake > 0) {
      const s = this.shake * 14;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    this.renderer.drawBackground(0.016, this.t);
    this.renderer.drawWorld(this, this.t);
    this.renderer.drawAimLine(this);
    ctx.restore();
    // pause veil
    if (this.mode === 'paused') {
      ctx.save();
      ctx.fillStyle = 'rgba(5,2,16,0.72)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#ffe9a3';
      ctx.font = 'bold 44px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 8);
      ctx.font = '18px monospace';
      ctx.fillStyle = '#cfe8ff';
      ctx.fillText('Press P to resume · R to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
      ctx.restore();
    }
  }
}
