// Circle collision helpers for AETHER BLOOM.
// Everything in the game is a circle; one distance check decides a hit.

export function circlesHit(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const r = a.r + b.r;
  return dx * dx + dy * dy < r * r;
}

export function clampToArena(e, w, h, margin = 0) {
  e.x = Math.max(margin, Math.min(w - margin, e.x));
  e.y = Math.max(margin, Math.min(h - margin, e.y));
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}
