// Enemy factory and movement AI for AETHER BLOOM.
// Each kind has one readable behaviour: mites wobble down, darters dive at
// the moth, spinners strafe and shoot, bruisers bulldoze, the boss blooms.

import { ENEMY_TYPES, bossHp } from './config.js';

let nextId = 1;

export function makeEnemy(kind, wave, w, h) {
  const t = ENEMY_TYPES[kind];
  const hp = kind === 'boss' ? bossHp(wave) : t.hp;
  const e = {
    id: nextId++,
    kind,
    x: 40 + Math.random() * (w - 80),
    y: kind === 'boss' ? -70 : -30 - Math.random() * 60,
    vx: 0, vy: t.speed,
    radius: t.radius,
    hp, maxHp: hp,
    score: t.score,
    color: t.color,
    angle: 0,
    t: Math.random() * 10,
    fireTimer: 1.2 + Math.random(),
    burstTimer: 0,
    burstLeft: 0,
    flash: 0,
    wobblePhase: Math.random() * Math.PI * 2,
    baseX: 0,
  };
  e.baseX = e.x;
  return e;
}

export function updateEnemy(e, dt, player, w, h, spawnBullet) {
  e.t += dt;
  if (e.flash > 0) e.flash -= dt;
  const speedScale = 1 + (e.wave || 0) * 0.01;

  if (e.kind === 'mite') {
    e.y += e.vy * speedScale * dt;
    e.x = e.baseX + Math.sin(e.t * 1.6 + e.wobblePhase) * 42;
  } else if (e.kind === 'darter') {
    // drift down, then lock on and dive at the moth
    e.y += e.vy * 0.55 * dt;
    if (e.y > 60 && !e.diving) {
      e.diving = true;
      const dx = player.x - e.x, dy = player.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      e.vx = (dx / d) * 300; e.vy = (dy / d) * 300;
      e.angle = Math.atan2(dy, dx);
    }
    if (e.diving) { e.x += e.vx * dt; e.y += e.vy * dt; }
  } else if (e.kind === 'spinner') {
    e.y += e.vy * speedScale * dt;
    e.x = e.baseX + Math.sin(e.t * 1.1 + e.wobblePhase) * 70;
    e.fireTimer -= dt;
    if (e.fireTimer <= 0 && e.y > 0 && e.y < h * 0.7) {
      e.fireTimer = 2.1;
      const dx = player.x - e.x, dy = player.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      spawnBullet(e.x, e.y + e.radius, (dx / d) * 240, (dy / d) * 240, 6);
    }
  } else if (e.kind === 'bruiser') {
    e.y += e.vy * speedScale * dt;
    e.x = e.baseX + Math.sin(e.t * 0.7 + e.wobblePhase) * 24;
  } else if (e.kind === 'boss') {
    // descend to her perch, then sweep side to side firing radial bursts
    if (e.y < 110) { e.y += 46 * dt; }
    else {
      e.x = w / 2 + Math.sin(e.t * 0.55) * (w / 2 - 130);
      e.fireTimer -= dt;
      if (e.fireTimer <= 0) {
        e.fireTimer = 1.5;
        e.burstLeft = 10; e.burstTimer = 0;
      }
      if (e.burstLeft > 0) {
        e.burstTimer -= dt;
        if (e.burstTimer <= 0) {
          e.burstTimer = 0.09;
          e.burstLeft -= 1;
          const a = (e.burstLeft / 10) * Math.PI * 2 + e.t;
          spawnBullet(e.x, e.y + e.radius, Math.cos(a) * 190, Math.sin(a) * 190 + 60, 7);
        }
      }
    }
  }
  return e.y > h + 80 || e.x < -120 || e.x > w + 120;
}
