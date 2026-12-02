// Procedural sprites for AETHER BLOOM — every creature drawn in code, no
// image files. Bold readable shapes, high-contrast glow, the nearest threat
// always the brightest thing on screen.

export function drawGlowCircle(ctx, x, y, r, color, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

// The player: a Lumen Moth — bright core, flapping wings, a soft halo.
export function drawMoth(ctx, x, y, t, invulnerable, shieldOn) {
  const flap = Math.sin(t * 18) * 0.55;
  ctx.save();
  ctx.translate(x, y);
  if (invulnerable && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  drawGlowCircle(ctx, 0, 0, 16, '#ffe9a3', 0.5);
  // wings
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, -22 - flap * 14, -30, 2 - flap * 8);
  ctx.quadraticCurveTo(-14, 10, 0, 4); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, -22 - flap * 14, 30, 2 - flap * 8);
  ctx.quadraticCurveTo(14, 10, 0, 4); ctx.fill();
  // body
  ctx.fillStyle = '#fff7d6';
  ctx.beginPath(); ctx.ellipse(0, 0, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1b1030';
  ctx.beginPath(); ctx.arc(-2.5, -8, 1.8, 0, Math.PI * 2); ctx.arc(2.5, -8, 1.8, 0, Math.PI * 2); ctx.fill();
  // antennae
  ctx.strokeStyle = '#ffe9a3'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-3, -11); ctx.quadraticCurveTo(-8, -20, -12, -22); ctx.moveTo(3, -11); ctx.quadraticCurveTo(8, -20, 12, -22); ctx.stroke();
  ctx.restore();
  if (shieldOn) {
    ctx.save();
    ctx.strokeStyle = 'rgba(77,216,255,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 26 + Math.sin(t * 6) * 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

// Enemy bodies by kind — each reads at a glance in a screenshot.
export function drawEnemy(ctx, e, t) {
  ctx.save();
  ctx.translate(e.x, e.y);
  drawGlowCircle(ctx, 0, 0, e.radius, e.color, 0.4);
  ctx.fillStyle = e.color;
  if (e.kind === 'mite') {
    // pulsing spiky blob
    const spikes = 8;
    ctx.beginPath();
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const r = e.radius * (i % 2 === 0 ? 1.15 : 0.8);
      const px = Math.cos(a + t) * r, py = Math.sin(a + t) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.fill();
  } else if (e.kind === 'darter') {
    // dart: a sharp arrowhead pointing down at the player
    ctx.rotate(e.angle + Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, e.radius + 6); ctx.lineTo(-e.radius * 0.8, -e.radius); ctx.lineTo(0, -e.radius * 0.4); ctx.lineTo(e.radius * 0.8, -e.radius); ctx.closePath(); ctx.fill();
  } else if (e.kind === 'spinner') {
    // rotating gear with a bright eye
    ctx.rotate(t * 2.2);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.fillRect(-3, -e.radius - 4, 6, 10);
    }
    ctx.beginPath(); ctx.arc(0, 0, e.radius * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(-t * 2.2);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b1030';
    ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fill();
  } else if (e.kind === 'bruiser') {
    // armoured hexagon with cracks
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.4;
      const px = Math.cos(a) * e.radius, py = Math.sin(a) * e.radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-e.radius * 0.5, 0); ctx.lineTo(0, e.radius * 0.4); ctx.lineTo(e.radius * 0.5, -e.radius * 0.3); ctx.stroke();
  } else if (e.kind === 'boss') {
    // Thorn Queen: a huge crowned bloom, thorns rotating around her
    const thorns = 10;
    ctx.fillStyle = '#8f1d3d';
    for (let i = 0; i < thorns; i++) {
      const a = (i / thorns) * Math.PI * 2 + t * 0.5;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(e.radius * 0.9, 0); ctx.lineTo(e.radius * 1.5, -7); ctx.lineTo(e.radius * 1.5, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = e.color;
    ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(-16, -8, 7, 0, Math.PI * 2); ctx.arc(16, -8, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b1030';
    ctx.beginPath(); ctx.arc(-16, -8, 3.2, 0, Math.PI * 2); ctx.arc(16, -8, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 6, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // hit flash
  if (e.flash > 0) {
    ctx.globalAlpha = Math.min(1, e.flash * 6);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // hp pips for tough enemies
  if (e.maxHp > 3) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(-e.radius, -e.radius - 12, e.radius * 2, 5);
    ctx.fillStyle = '#ff5d8f';
    ctx.fillRect(-e.radius, -e.radius - 12, e.radius * 2 * (e.hp / e.maxHp), 5);
  }
  ctx.restore();
}

export function drawBullet(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  drawGlowCircle(ctx, 0, 0, 5, b.friendly ? '#ffe9a3' : '#ff5d8f', 0.6);
  ctx.fillStyle = b.friendly ? '#fff7d6' : '#ff8fb0';
  ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawOrb(ctx, o, t) {
  const pulse = 1 + Math.sin(t * 6 + o.phase) * 0.15;
  ctx.save();
  ctx.translate(o.x, o.y);
  drawGlowCircle(ctx, 0, 0, 8 * pulse, '#fff3b0', 0.7);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(0, 0, 6 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawPowerup(ctx, p, t) {
  const bob = Math.sin(t * 4 + p.phase) * 3;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  drawGlowCircle(ctx, 0, 0, 16, p.color, 0.5);
  ctx.fillStyle = '#10102a';
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = p.color; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = p.color;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(p.letter, 0, 1);
  ctx.restore();
}

export function drawParticle(ctx, p) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
  ctx.fillStyle = p.color;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.life / p.maxLife), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
