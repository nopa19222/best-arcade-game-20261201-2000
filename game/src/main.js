// AETHER BLOOM — bootstrap: loop, overlays and the playtest handle.
// The loop clamps delta time so a tab switch never teleports the moth.

import { Game } from './game.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const hud = {
  score: document.getElementById('hud-score'),
  lives: document.getElementById('hud-lives'),
  wave: document.getElementById('hud-wave'),
  bloomFill: document.getElementById('bloom-fill'),
  combo: document.getElementById('hud-combo'),
  timers: document.getElementById('hud-timers'),
  message: document.getElementById('hud-message'),
  finalScore: document.getElementById('final-score'),
  finalWave: document.getElementById('final-wave'),
  bestScore: document.getElementById('best-score'),
};

const game = new Game(canvas, hud);
window.__game = game; // playtest handle: state, start(), bloomBurst(), damagePlayer()

const titleScreen = document.getElementById('title-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const pauseHint = document.getElementById('pause-hint');

function showOnly(which) {
  titleScreen.classList.toggle('hidden', which !== 'title');
  gameOverScreen.classList.toggle('hidden', which !== 'gameover');
  pauseHint.classList.toggle('hidden', which !== 'playing');
}

document.getElementById('start-button').addEventListener('click', () => {
  game.sound.unlock();
  game.start();
  showOnly('playing');
});
document.getElementById('restart-button').addEventListener('click', () => {
  game.sound.unlock();
  game.start();
  showOnly('playing');
});
canvas.addEventListener('dblclick', () => game.bloomBurst());

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  const input = game.input;
  if (game.mode === 'title' && (input.pressed('enter') || input.pressed(' '))) {
    game.sound.unlock();
    game.start();
    showOnly('playing');
  } else if (game.mode === 'gameover' && (input.pressed('enter') || input.pressed('r'))) {
    game.sound.unlock();
    game.start();
    showOnly('playing');
  } else if (game.mode === 'playing' && input.pressed('r')) {
    game.start();
    showOnly('playing');
  } else if (game.mode === 'paused' && (input.pressed('p') || input.pressed('escape'))) {
    game.mode = 'playing';
    showOnly('playing');
  }
  if (game.mode === 'gameover') showOnly('gameover');
  if (game.mode === 'title') showOnly('title');
  game.update(dt);
  game.render();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
