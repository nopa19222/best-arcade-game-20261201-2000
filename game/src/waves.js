// Wave director for AETHER BLOOM — queues, pacing and the boss rhythm.
// A wave is a queue of enemy kinds dealt out on a timer; the wave clears
// when the queue is empty and the sky is empty. Every 5th wave is a boss.

import { waveComposition, waveSpawnInterval } from './config.js';
import { makeEnemy } from './enemies.js';

export class WaveDirector {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.wave = 0;
    this.queue = [];
    this.spawnTimer = 0;
    this.betweenWaves = 0;
    this.bossWave = false;
    this.bossSpawned = false;
  }

  startWave(n) {
    this.wave = n;
    const comp = waveComposition(n);
    this.queue = [];
    for (const [kind, count] of Object.entries(comp)) {
      for (let i = 0; i < count; i++) this.queue.push(kind);
    }
    // shuffle the queue, but the boss always leads her wave
    for (let i = this.queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.queue[i], this.queue[j]] = [this.queue[j], this.queue[i]];
    }
    if (n % 5 === 0) {
      this.queue = ['boss', ...this.queue.filter((k) => k !== 'boss')];
      this.bossWave = true;
    } else this.bossWave = false;
    this.bossSpawned = false;
    this.spawnTimer = 0.4;
  }

  // Returns newly spawned enemies this frame.
  update(dt, enemyCount) {
    const spawned = [];
    if (this.betweenWaves > 0) {
      this.betweenWaves -= dt;
      if (this.betweenWaves <= 0) this.startWave(this.wave + 1);
      return spawned;
    }
    if (this.queue.length === 0) return spawned;
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return spawned;
    this.spawnTimer = waveSpawnInterval(this.wave);
    // never crowd the sky: cap live enemies so the frame stays readable
    if (enemyCount >= 14) { this.spawnTimer = 0.3; return spawned; }
    const kind = this.queue.shift();
    const e = makeEnemy(kind, this.wave, this.w, this.h);
    e.wave = this.wave;
    if (kind === 'boss') this.bossSpawned = true;
    spawned.push(e);
    return spawned;
  }

  get cleared() { return this.queue.length === 0; }

  beginBreak(seconds = 3) { this.betweenWaves = seconds; }
}
