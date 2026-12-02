// Power-ups for AETHER BLOOM — drops, timers and the bloom charge.
// A drop is a risk decision: it falls where the enemy died, and the moth
// has to go and get it before it drifts away.

import { POWERUP_TYPES } from './config.js';

const LETTERS = { spread: 'S', rapid: 'R', shield: 'H', magnet: 'M', bloom: 'B' };

export function rollPowerupKind() {
  const roll = Math.random();
  if (roll < 0.30) return 'spread';
  if (roll < 0.55) return 'rapid';
  if (roll < 0.75) return 'shield';
  if (roll < 0.90) return 'magnet';
  return 'bloom';
}

export function makePowerup(kind, x, y) {
  const def = POWERUP_TYPES[kind];
  return {
    kind, x, y,
    r: 15,
    vy: 55,
    color: def.color,
    label: def.label,
    letter: LETTERS[kind],
    seconds: def.seconds,
    phase: Math.random() * 10,
    life: 9,
  };
}

export function updatePowerup(p, dt) {
  p.y += p.vy * dt;
  p.life -= dt;
  return p.life <= 0 || p.y > 660;
}

// Apply a collected power-up to the player state; returns a HUD message.
export function applyPowerup(player, kind) {
  const def = POWERUP_TYPES[kind];
  if (kind === 'bloom') {
    player.bloom = Math.min(100, player.bloom + 50);
    return 'BLOOM +50';
  }
  player.timers[kind] = def.seconds;
  if (kind === 'spread') player.spread = 3;
  if (kind === 'rapid') player.fireInterval = 0.08;
  return `${def.label} ${def.seconds}s`;
}

// Tick down active timers; restore defaults when they lapse.
export function tickPowerupTimers(player, dt) {
  for (const k of Object.keys(player.timers)) {
    player.timers[k] -= dt;
    if (player.timers[k] <= 0) {
      delete player.timers[k];
      if (k === 'spread') player.spread = 1;
      if (k === 'rapid') player.fireInterval = 0.16;
    }
  }
}
