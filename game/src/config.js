// AETHER BLOOM — tuning constants, enemy roster and wave table.
// One rule in ten seconds: fly, shoot the Shade, gather the Bloom.
// Everything the waves director needs lives here so balance is one file.

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;

export const PLAYER = {
  radius: 14,
  speed: 330,
  fireInterval: 0.16,
  rapidFireInterval: 0.08,
  bulletSpeed: 640,
  bulletRadius: 5,
  startLives: 3,
  invulnerableSeconds: 2.0,
  magnetRadius: 90,
  magnetBoostRadius: 260,
};

export const SCORING = {
  orb: 25,
  comboWindowSeconds: 2.5,
  comboMax: 8,
  waveClearBonus: 250,
  bossBonus: 5000,
  bloomChargePerOrb: 9,
  bloomChargePerKill: 2,
};

export const ENEMY_TYPES = {
  mite:    { hp: 1, speed: 70,  radius: 15, score: 50,  color: '#ff5d8f', orbChance: 0.30, powerChance: 0.06 },
  darter:  { hp: 1, speed: 210, radius: 12, score: 100, color: '#ffb347', orbChance: 0.35, powerChance: 0.08 },
  spinner: { hp: 3, speed: 55,  radius: 18, score: 200, color: '#b06bff', orbChance: 0.55, powerChance: 0.14 },
  bruiser: { hp: 9, speed: 38,  radius: 28, score: 400, color: '#4dd8ff', orbChance: 1.00, powerChance: 0.60 },
  boss:    { hp: 70, speed: 30, radius: 52, score: 5000, color: '#ff2e63', orbChance: 0.00, powerChance: 0.00 },
};

export const POWERUP_TYPES = {
  spread: { color: '#ffd94d', label: 'SPREAD', seconds: 12 },
  rapid:  { color: '#7dff5e', label: 'RAPID',  seconds: 10 },
  shield: { color: '#4dd8ff', label: 'SHIELD', seconds: 10 },
  magnet: { color: '#ff8df5', label: 'MAGNET', seconds: 12 },
  bloom:  { color: '#fff3b0', label: 'BLOOM',  seconds: 0 },
};

// Wave composition: how many of each type queue up in wave n (1-based).
// Boss waves (every 5th) are a boss plus a mite escort.
export function waveComposition(n) {
  if (n % 5 === 0) return { boss: 1, mite: 4 + n, darter: 2 + n, spinner: Math.floor(n / 2) };
  return {
    mite: 6 + n * 2,
    darter: n >= 2 ? 2 + n : 0,
    spinner: n >= 3 ? 1 + Math.floor(n / 2) : 0,
    bruiser: n >= 4 ? Math.floor(n / 3) : 0,
  };
}

export function waveSpawnInterval(n) {
  return Math.max(0.45, 1.15 - n * 0.06);
}

export function bossHp(n) {
  return ENEMY_TYPES.boss.hp + (n - 5) * 8;
}
