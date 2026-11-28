// Gobble Dash entry point: the state machine (title -> playing -> paused ->
// over), the fixed-step game loop, sound wiring and the ?shot= stills used
// for screenshots. The game runs entirely from this page's own files.

import { VIEW } from './config.js';
import { World, EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_GOLDEN, EVENT_HIT, EVENT_PIE, EVENT_STAGE } from './world.js';
import { Renderer, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const renderer = new Renderer(ctx);
const input = new Input(canvas);
const sounds = new SoundBank();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 7);

let screen = SCREEN_TITLE;
let world = new World();
let best = 0;
let isNewBest = false;
let lastTime = 0;
let accumulator = 0;
const FIXED_STEP = 1 / 120;

function startRun() {
  world = new World();
  world.best = best;
  screen = SCREEN_PLAY;
  isNewBest = false;
  sounds.unlock();
  sounds.play('click');
}

function endRun() {
  screen = SCREEN_OVER;
  const finalScore = Math.floor(world.score);
  isNewBest = finalScore > best;
  if (isNewBest) best = finalScore;
  world.best = best;
  if (world.escaped) sounds.play('escaped');
  else sounds.play('caught');
}

function handleEvents(events) {
  if (events & EVENT_HIT) {
    sounds.play('hit');
    sounds.gobble();
  }
  if (events & EVENT_CORN) sounds.play('corn');
  if (events & EVENT_GOLDEN) sounds.play('golden');
  if (events & EVENT_PIE) sounds.play('pie');
  if (events & EVENT_STAGE) sounds.play('stage');
  if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) endRun();
}

function insideButton(click, x, y, w, h) {
  return click && click.x >= x && click.x <= x + w && click.y >= y && click.y <= y + h;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastTime) / 1000 || 0);
  lastTime = now;

  if (screen === SCREEN_PLAY) {
    accumulator += dt;
    let stepped = false;
    while (accumulator >= FIXED_STEP) {
      accumulator -= FIXED_STEP;
      const intent = { jump: input.jumpPressed, duck: input.duckHeld };
      const events = world.step(FIXED_STEP, intent);
      handleEvents(events);
      // A press is consumed by the first sub-step that sees it.
      input.endFrame();
      stepped = true;
      if (screen !== SCREEN_PLAY) break;
    }
    // On a fast display a frame can pass without a step running: leave the
    // press standing so the next step still sees it.
    if (stepped) input.endFrame();
  } else {
    // Screen transitions from keys and clicks, read before the press is cleared.
    if (screen === SCREEN_TITLE) {
      if (input.jumpPressed || insideButton(input.click, 490, 520, 300, 64)) startRun();
    } else if (screen === SCREEN_OVER) {
      if (input.jumpPressed || insideButton(input.click, 490, 490, 300, 64)) startRun();
    } else if (screen === SCREEN_PAUSE) {
      if (input.jumpPressed) screen = SCREEN_PLAY;
    }
    input.endFrame();
  }

  // Draw.
  if (screen === SCREEN_TITLE) renderer.drawTitle(world, best);
  else if (screen === SCREEN_PLAY) {
    renderer.drawWorld(world, SCREEN_PLAY);
    renderer.drawHud(world);
  } else if (screen === SCREEN_PAUSE) {
    renderer.drawPause(world);
  } else {
    renderer.drawOver(world, best, isNewBest);
  }
}

input.onPause = () => {
  if (screen === SCREEN_PLAY) screen = SCREEN_PAUSE;
  else if (screen === SCREEN_PAUSE) screen = SCREEN_PLAY;
};
input.onMute = () => {
  sounds.unlock();
  sounds.toggleMute();
};
input.onAnyKey = (code) => {
  sounds.unlock();
  if (code === 'KeyR' && (screen === SCREEN_OVER || screen === SCREEN_PLAY)) startRun();
};

// A ?shot= URL renders one deterministic still instead of the live game.
if (shotName) {
  const staged = stageShot(shotName, shotSeed);
  world = staged.world;
  world.best = 1230;
  screen = staged.screen;
  if (screen === SCREEN_TITLE) renderer.drawTitle(world, 1230);
  else if (screen === SCREEN_OVER) renderer.drawOver(world, 1230, false);
  else {
    renderer.drawWorld(world, SCREEN_PLAY);
    renderer.drawHud(world);
  }
  // Expose the staged world so a play-test can read the real state.
  window.__gobble = { world, screen, shot: shotName };
} else {
  world.best = best;
  window.__gobble = {
    get world() { return world; },
    get screen() { return screen; },
    get best() { return best; },
    start: startRun,
  };
  requestAnimationFrame(frame);
}
