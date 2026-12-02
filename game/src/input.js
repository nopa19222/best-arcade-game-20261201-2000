// Keyboard + mouse state for AETHER BLOOM.
// Movement keys, firing, bloom trigger, pause and restart — one object,
// read-only from the game loop. Mouse aim is the primary fire direction.

export class InputState {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseX = canvas.width / 2;
    this.mouseY = canvas.height / 3;
    this.mouseDown = false;
    this.mouseMoved = false;
    this._pressed = new Set();
    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this._pressed.add(e.key.toLowerCase());
      this.keys.add(e.key.toLowerCase());
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => { this.keys.clear(); this.mouseDown = false; });
    this.canvas.addEventListener('mousemove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (this.canvas.width / r.width);
      this.mouseY = (e.clientY - r.top) * (this.canvas.height / r.height);
      this.mouseMoved = true;
    });
    this.canvas.addEventListener('mousedown', (e) => { if (e.button === 0) this.mouseDown = true; });
    window.addEventListener('mouseup', () => { this.mouseDown = false; });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // True only on the frame the key went down (consumed by the caller).
  pressed(key) {
    const hit = this._pressed.has(key.toLowerCase());
    if (hit) this._pressed.delete(key.toLowerCase());
    return hit;
  }

  endFrame() { this._pressed.clear(); }

  get moveX() {
    let x = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    return x;
  }

  get moveY() {
    let y = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    return y;
  }

  get firing() {
    return this.mouseDown || this.keys.has(' ') || this.keys.has('j') || this.keys.has('z');
  }
}
