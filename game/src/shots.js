// Deterministic screenshot scenes behind ?shot=start|play|kitchen|end&seed=N.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a small autopilot, so the frame is what a real
// run looks like and the same seed always gives the same frame.

import { World, EVENT_CAUGHT, EVENT_ESCAPED } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const STEP = 1 / 60;
const START_STEPS = 60; // one second of idle farm life behind the title
const PLAY_STEPS = 60 * 16; // sixteen seconds into the farmyard
const KITCHEN_MAX_STEPS = 60 * 150; // generous cap to reach the kitchen
const END_STEPS = 60 * 240; // a careless run until the farmer catches up

// The autopilot jumps when a ground obstacle is close and ducks under a
// swinging knife. `skill` 1.0 never misses; 0.0 never jumps at all.
// Gaps are measured to the turkey's nose (the front of its hitbox), not its
// left edge: measuring to the left edge fires the jump far too late, when the
// obstacle is already at the turkey's beak.
export function autopilot(world, skill) {
  const p = world.player;
  const box = world.playerBox;
  const nose = box.x + box.w;
  let wantJump = false;
  let wantDuck = false;
  for (const o of world.obstacles) {
    const gapNose = o.x - nose;
    if (o.x + o.w < box.x - 20 || gapNose > 340) continue;
    if (o.kind === 'knifeSwing') {
      if (gapNose < 240) wantDuck = true;
      continue;
    }
    if (o.kind === 'knifeFall' && !o.falling) continue;
    // First jump: the trigger is timed to the obstacle's height. A tall
    // obstacle needs an early jump so the arc's high window covers the whole
    // crossing; a short one needs a late jump, or the turkey lands before
    // its tail has passed under the box. The jump lasts 0.92 s.
    const lead = o.h >= 90 ? 0.38 : o.h >= 50 ? 0.30 : 0.22;
    if (p.onGround && gapNose < world.speed * lead) wantJump = true;
    // Double jump: only while falling toward an obstacle that is still ahead
    // (gapNose > 70). Jumping straight up through one already beside the
    // turkey just trades a bump for a skewering, and a needless double jump
    // at the apex leaves the turkey airborne so long it lands on the next
    // obstacle instead.
    if (!p.onGround && p.jumpsUsed < 2 && p.vy > 0 && gapNose > 70 && gapNose < 200) wantJump = true;
  }
  // Never jump for corn: a mistimed hop for a cob leaves the turkey airborne
  // and descending right where the next obstacle is.
  if (skill < 1 && world.random.chance(1 - skill)) {
    wantJump = false;
    wantDuck = false;
  }
  return { jump: wantJump, duck: wantDuck };
}

function runSteps(world, steps, skill) {
  let events = 0;
  for (let i = 0; i < steps; i += 1) {
    events = world.step(STEP, autopilot(world, skill));
    if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) break;
  }
  return events;
}

// Stage a scene and return the screen to draw over it.
export function stageShot(name, seed) {
  const world = new World(seed);
  if (name === 'play') {
    runSteps(world, PLAY_STEPS, 1);
    return { world, screen: SCREEN_PLAY };
  }
  if (name === 'kitchen') {
    // Step until the run reaches the kitchen stage, then play it with a
    // sloppy pilot so the farmer is breathing down the turkey's neck.
    let steps = 0;
    while (world.stageIndex < 2 && !world.over && steps < KITCHEN_MAX_STEPS) {
      world.step(STEP, autopilot(world, 1));
      steps += 1;
    }
    runSteps(world, 60 * 8, 0.82);
    if (!world.over) {
      world.pressure = Math.max(world.pressure, 0.72);
    }
    return { world, screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'end') {
    runSteps(world, END_STEPS, 0);
    return { world, screen: SCREEN_OVER };
  }
  runSteps(world, START_STEPS, 1);
  // The farmer lurks just in frame on the title, so the chase reads at once.
  world.pressure = 0.45;
  return { world, screen: SCREEN_TITLE };
}
