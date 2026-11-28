// Keyboard, mouse and touch input for Gobble Dash. One job: turn raw events
// into a small set of intents the game loop reads each frame.

import { KEYS } from './config.js';

export class Input {
  constructor(canvas) {
    this.jumpPressed = false; // edge: true for exactly one frame after a press
    this.jumpHeld = false;
    this.duckHeld = false;
    this.onPause = null;
    this.onMute = null;
    this.onAnyKey = null;
    this.click = null; // {x, y} in canvas coordinates, consumed by the screens
    this._consumeJump = false;

    window.addEventListener('keydown', (event) => {
      if (KEYS.jump.includes(event.code)) {
        if (!event.repeat) this.jumpPressed = true;
        this.jumpHeld = true;
        event.preventDefault();
      } else if (KEYS.duck.includes(event.code)) {
        this.duckHeld = true;
        event.preventDefault();
      } else if (KEYS.pause.includes(event.code)) {
        if (this.onPause) this.onPause();
      } else if (KEYS.mute.includes(event.code)) {
        if (this.onMute) this.onMute();
      }
      if (this.onAnyKey) this.onAnyKey(event.code);
    });
    window.addEventListener('keyup', (event) => {
      if (KEYS.jump.includes(event.code)) this.jumpHeld = false;
      if (KEYS.duck.includes(event.code)) this.duckHeld = false;
    });
    window.addEventListener('blur', () => {
      this.jumpHeld = false;
      this.duckHeld = false;
    });

    const toCanvas = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height,
      };
    };
    canvas.addEventListener('pointerdown', (event) => {
      this.click = toCanvas(event.clientX, event.clientY);
      // A tap on the play field jumps, like Space.
      this.jumpPressed = true;
      this.jumpHeld = true;
      if (this.onAnyKey) this.onAnyKey('Pointer');
    });
    window.addEventListener('pointerup', () => {
      this.jumpHeld = false;
    });
  }

  // Call at the end of each frame so a press is seen exactly once.
  endFrame() {
    this.jumpPressed = false;
    this.click = null;
  }
}
