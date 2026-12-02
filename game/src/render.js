// Canvas rendering for AETHER BLOOM — background, world and HUD.
// The HUD is drawn in the DOM (see index.html) so the score, lives and wave
// stay crisp in screenshots; this file paints the playfield itself.

import { drawMoth, drawEnemy, drawBullet, drawOrb, drawPowerup, drawParticle, drawGlowCircle } from './sprites.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    for (let i = 0; i < 130; i++) {
      this.stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 0.5 + Math.random() * 1.6,
        speed: 8 + Math.random() * 26,
        tw: Math.random() * 10,
      });
    }
    this.nebulae = [
      { x: 180, y: 140, r: 220, color: 'rgba(90,40,160,0.20)' },
      { x: 800, y: 420, r: 260, color: 'rgba(20,90,120,0.18)' },
      { x: 480, y: 560, r: 200, color: 'rgba(160,40,90,0.12)' },
    ];
  }

  drawBackground(dt, t) {
    const { ctx, canvas: c } = this;
    const g = ctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, '#0b0620');
    g.addColorStop(0.6, '#160a33');
    g.addColorStop(1, '#0a0518');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    for (const n of this.nebulae) drawGlowCircle(ctx, n.x, n.y, n.r, n.color, 1);
    for (const s of this.stars) {
      s.y += s.speed * dt;
      if (s.y > c.height) { s.y = -2; s.x = Math.random() * c.width; }
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.8 + s.tw));
      ctx.fillStyle = '#cfe8ff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawWorld(state, t) {
    const { ctx } = this;
    for (const o of state.orbs) drawOrb(ctx, o, t);
    for (const p of state.powerups) drawPowerup(ctx, p, t);
    for (const e of state.enemies) drawEnemy(ctx, e, t);
    for (const b of state.bullets) drawBullet(ctx, b);
    for (const p of state.particles) drawParticle(ctx, p);
    if (state.mode === 'playing' || state.mode === 'paused') {
      drawMoth(ctx, state.player.x, state.player.y, t, state.player.invulnerable > 0, state.player.timers.shield > 0);
    }
    if (state.bloomFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.7, state.bloomFlash);
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.restore();
    }
  }

  drawAimLine(state) {
    if (state.mode !== 'playing' || !state.input.mouseMoved) return;
    const { ctx } = this;
    const p = state.player;
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#ffe9a3';
    ctx.setLineDash([4, 8]);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(state.input.mouseX, state.input.mouseY); ctx.stroke();
    ctx.restore();
  }
}
