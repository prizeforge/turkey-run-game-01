// The world simulation: the turkey's physics, the farmer's pressure, obstacle
// and pickup spawning per stage, collisions, score and the win/lose rules.
// Pure logic, no drawing: render.js draws whatever this holds.

import {
  ESCAPE_DISTANCE,
  FARMER,
  GROUND_Y,
  LIVES,
  OBSTACLES,
  PICKUPS,
  PIXELS_PER_METRE,
  RUN,
  STAGES,
  STAGE_TABLES,
  TURKEY,
  TURKEY_X,
} from './config.js';
import { makeRandom } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_GOLDEN = 4;
export const EVENT_PIE = 8;
export const EVENT_CAUGHT = 16;
export const EVENT_ESCAPED = 32;
export const EVENT_STAGE = 64;
export const EVENT_JUMP = 128;
export const EVENT_DUCK = 256;

export function stageIndexFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

export class World {
  constructor(seed) {
    this.random = makeRandom(seed === undefined ? (Date.now() % 2147483647) : seed);
    this.reset();
  }

  reset() {
    this.time = 0;
    this.distance = 0;
    this.score = 0;
    this.speed = RUN.startSpeed;
    this.lives = LIVES;
    this.pressure = FARMER.startPressure;
    this.stageIndex = 0;
    this.over = false;
    this.escaped = false;
    this.caught = false;
    this.runClock = 0;
    this.invulnerableUntil = -1;
    this.stumbleUntil = -1;
    this.cornEaten = 0;
    this.obstaclesDodged = 0;
    this.jumps = 0;
    this.player = {
      x: TURKEY_X,
      y: GROUND_Y - TURKEY.height,
      vy: 0,
      jumpsUsed: 0,
      ducking: false,
      onGround: true,
    };
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.floaters = [];
    this.leaves = [];
    this.nextSpawnX = 900;
    this.nextCornX = 700;
    for (let i = 0; i < 14; i += 1) {
      this.leaves.push({
        x: this.random.range(0, 1280),
        y: this.random.range(0, 500),
        s: this.random.range(3, 7),
        v: this.random.range(18, 42),
        sway: this.random.range(0, 6.28),
      });
    }
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  get playerBox() {
    const ducking = this.player.ducking && this.player.onGround;
    const h = ducking ? TURKEY.duckHeight : TURKEY.height;
    return {
      x: this.player.x + 8,
      y: this.player.y + (TURKEY.height - h),
      w: TURKEY.width - 16,
      h,
    };
  }

  get farmerX() {
    // The farmer runs behind the turkey; pressure 0 keeps him off-screen left,
    // pressure 1 puts his pitchfork at the turkey's tail.
    return -70 + this.pressure * 300;
  }

  jump() {
    if (this.over) return false;
    const p = this.player;
    if (p.onGround) {
      p.vy = TURKEY.jumpVelocity;
      p.onGround = false;
      p.jumpsUsed = 1;
      p.ducking = false;
      this.jumps += 1;
      this.spawnDust(6);
      return true;
    }
    if (p.jumpsUsed < 2) {
      p.vy = TURKEY.doubleJumpVelocity;
      p.jumpsUsed = 2;
      this.jumps += 1;
      this.spawnFeathers(4);
      return true;
    }
    return false;
  }

  setDucking(duck) {
    if (this.over) return;
    this.player.ducking = duck && this.player.onGround;
  }

  spawnDust(n) {
    for (let i = 0; i < n; i += 1) {
      this.particles.push({
        x: this.player.x + this.random.range(0, 50),
        y: GROUND_Y - 2,
        vx: this.random.range(-60, -10),
        vy: this.random.range(-70, -10),
        life: this.random.range(0.25, 0.5),
        max: 0.5,
        size: this.random.range(4, 9),
        color: '#d8c49a',
      });
    }
  }

  spawnFeathers(n) {
    for (let i = 0; i < n; i += 1) {
      this.particles.push({
        x: this.player.x + this.random.range(0, 60),
        y: this.player.y + this.random.range(0, 40),
        vx: this.random.range(-40, 40),
        vy: this.random.range(-30, 30),
        life: this.random.range(0.4, 0.8),
        max: 0.8,
        size: this.random.range(3, 6),
        color: '#c2571b',
      });
    }
  }

  spawnSparkle(x, y, color) {
    for (let i = 0; i < 8; i += 1) {
      this.particles.push({
        x,
        y,
        vx: this.random.range(-90, 90),
        vy: this.random.range(-110, 20),
        life: this.random.range(0.3, 0.6),
        max: 0.6,
        size: this.random.range(2, 5),
        color: color || '#f7dc6f',
      });
    }
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color: color || '#fff', life: 0.9, max: 0.9 });
  }

  spawnObstacle(x) {
    const table = STAGE_TABLES[this.stageIndex];
    const kind = this.random.pick(table);
    const def = OBSTACLES[kind];
    const obstacle = {
      kind,
      x,
      y: GROUND_Y - def.height,
      w: def.width,
      h: def.height,
      passed: false,
      swingPhase: this.random.range(0, 6.28),
      falling: false,
      vy: 0,
    };
    if (kind === 'knifeSwing') {
      obstacle.y = GROUND_Y - def.height - 60;
      obstacle.hangY = 0;
    }
    this.obstacles.push(obstacle);
  }

  spawnPickup(x, kind) {
    const def = PICKUPS[kind];
    // Corn floats at jump-arc height or on the ground, so both routes pay.
    const high = this.random.chance(0.55);
    this.pickups.push({
      kind,
      x,
      y: high ? GROUND_Y - 150 : GROUND_Y - def.height - 6,
      w: def.width,
      h: def.height,
      bob: this.random.range(0, 6.28),
    });
  }

  updateSpawns() {
    const gap = this.stage.spawnGap;
    if (this.nextSpawnX < 1400) {
      this.spawnObstacle(this.nextSpawnX);
      this.nextSpawnX += this.random.range(gap[0], gap[1]);
      // Sometimes a pair of obstacles close together, for a real decision.
      // The gap between them stays wide enough to land and jump again.
      if (this.random.chance(0.15)) {
        this.spawnObstacle(this.nextSpawnX + this.random.range(320, 380));
        this.nextSpawnX += 380;
      }
    }
    if (this.nextCornX < 1400) {
      const roll = this.random.next();
      if (roll < 0.08 && this.lives < LIVES) this.spawnPickup(this.nextCornX, 'pie');
      else if (roll < 0.2) this.spawnPickup(this.nextCornX, 'golden');
      else this.spawnPickup(this.nextCornX, 'corn');
      // Corn comes in little trails of two or three.
      if (this.random.chance(0.6)) this.spawnPickup(this.nextCornX + 70, 'corn');
      if (this.random.chance(0.35)) this.spawnPickup(this.nextCornX + 140, 'corn');
      this.nextCornX += this.random.range(520, 860);
    }
  }

  step(dt, intent) {
    if (this.over) return EVENT_NONE;
    let events = EVENT_NONE;
    this.time += dt;
    this.runClock += dt;

    // Speed grows with distance, with a breather right after a stumble.
    const target = Math.min(
      RUN.maxSpeed,
      RUN.startSpeed + this.distance * RUN.speedPerMetre,
    );
    const slowed = this.time < this.stumbleUntil ? RUN.stumbleSlow : 1;
    this.speed += (target * slowed - this.speed) * Math.min(1, dt * 2);
    const move = this.speed * dt;

    this.distance += move / PIXELS_PER_METRE;
    this.score += move / PIXELS_PER_METRE;

    const nextStage = stageIndexFor(this.distance);
    if (nextStage !== this.stageIndex) {
      this.stageIndex = nextStage;
      events |= EVENT_STAGE;
    }

    // Turkey physics.
    const p = this.player;
    if (intent.jump) {
      const jumped = this.jump();
      if (jumped) events |= EVENT_JUMP;
    }
    this.setDucking(intent.duck);
    if (!p.onGround) {
      p.vy = Math.min(TURKEY.maxFall, p.vy + TURKEY.gravity * dt);
      p.y += p.vy * dt;
      if (p.y >= GROUND_Y - TURKEY.height) {
        p.y = GROUND_Y - TURKEY.height;
        p.vy = 0;
        p.onGround = true;
        p.jumpsUsed = 0;
        this.spawnDust(4);
      }
    }

    // Farmer pressure: corn pushes him back, time alone lets him creep up.
    this.pressure = Math.max(0, this.pressure - FARMER.decayPerSecond * dt);

    // Scroll the world left.
    this.nextSpawnX -= move;
    this.nextCornX -= move;
    this.updateSpawns();
    for (const o of this.obstacles) {
      o.x -= move;
      if (o.kind === 'knifeSwing') o.swingPhase += dt * 2.4;
      if (o.kind === 'knifeFall' && !o.falling && o.x < TURKEY_X + 340) {
        o.falling = true;
        o.vy = 60;
      }
      if (o.falling) {
        o.vy += 2600 * dt;
        o.y += o.vy * dt;
      }
    }
    for (const pk of this.pickups) {
      pk.x -= move;
      pk.bob += dt * 5;
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80 && o.y < GROUND_Y + 40);
    this.pickups = this.pickups.filter((pk) => pk.x + pk.w > -80);

    // Leaves drift down across the scene.
    for (const leaf of this.leaves) {
      leaf.y += leaf.v * dt;
      leaf.x -= move * 0.25 + Math.sin(this.time * 2 + leaf.sway) * 20 * dt;
      if (leaf.y > 640) {
        leaf.y = -10;
        leaf.x = this.random.range(0, 1280);
      }
      if (leaf.x < -10) leaf.x = 1290;
    }

    // Particles and floating score text.
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 300 * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
    for (const f of this.floaters) {
      f.y -= 46 * dt;
      f.life -= dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);

    // Running dust at the turkey's feet.
    if (p.onGround && this.random.chance(dt * 14)) this.spawnDust(1);

    // Collisions.
    const box = this.playerBox;
    const invulnerable = this.time < this.invulnerableUntil;
    for (const o of this.obstacles) {
      const ob = this.obstacleBox(o);
      if (!o.passed && o.x + o.w < box.x) {
        o.passed = true;
        this.obstaclesDodged += 1;
        this.score += OBSTACLES[o.kind].score;
        this.addFloater(o.x + o.w / 2, GROUND_Y - 170, `+${OBSTACLES[o.kind].score}`, '#f7dc6f');
      }
      if (!invulnerable && rectsOverlap(box, ob)) {
        this.registerHit(o);
        events |= EVENT_HIT;
        if (this.over) {
          events |= EVENT_CAUGHT;
          return events;
        }
        break;
      }
    }

    for (const pk of this.pickups) {
      const pb = { x: pk.x, y: pk.y + Math.sin(pk.bob) * 4, w: pk.w, h: pk.h };
      if (rectsOverlap(box, pb)) {
        pk.x = -9999;
        this.cornEaten += 1;
        const def = PICKUPS[pk.kind];
        this.score += def.points;
        this.addFloater(pk.x + pk.w / 2, pk.y - 10, `+${def.points}`, pk.kind === 'pie' ? '#ff8fa3' : '#f7dc6f');
        this.spawnSparkle(pk.x + pk.w / 2, pk.y + pk.h / 2, pk.kind === 'golden' ? '#f7dc6f' : '#f2c14e');
        if (pk.kind === 'pie') {
          this.lives = Math.min(LIVES, this.lives + 1);
          this.pressure = Math.max(0, this.pressure - 0.15);
          events |= EVENT_PIE;
        } else if (pk.kind === 'golden') {
          this.pressure = Math.max(0, this.pressure - FARMER.goldenRelief);
          events |= EVENT_GOLDEN;
        } else {
          this.pressure = Math.max(0, this.pressure - FARMER.cornRelief);
          events |= EVENT_CORN;
        }
      }
    }
    this.pickups = this.pickups.filter((pk) => pk.x > -9000);

    // The farmer catches up: pressure alone can end the run.
    if (this.pressure >= FARMER.catchPressure) {
      this.endRun(false);
      events |= EVENT_CAUGHT;
      return events;
    }

    // The forest edge: 1000 metres and the turkey is free.
    if (this.distance >= ESCAPE_DISTANCE) {
      this.endRun(true);
      events |= EVENT_ESCAPED;
      return events;
    }

    return events;
  }

  obstacleBox(o) {
    if (o.kind === 'knifeSwing') {
      // The blade hangs from the top; only its lower half can hit, and it
      // swings sideways, so the box follows the pendulum.
      const swing = Math.sin(o.swingPhase) * 0.9;
      const bladeY = o.y + 62;
      const bladeX = o.x + o.w / 2 + Math.sin(swing) * 62 - 12;
      return { x: bladeX, y: bladeY, w: 24, h: 84 };
    }
    if (o.kind === 'knifeFall' && !o.falling) {
      // Still pinned to the sky: harmless until it drops.
      return { x: -9999, y: -9999, w: 1, h: 1 };
    }
    // Forgiving boxes: shave a few pixels off each side so near misses feel fair.
    return { x: o.x + 6, y: o.y + 4, w: o.w - 12, h: o.h - 4 };
  }

  registerHit(obstacle) {
    this.lives -= 1;
    this.pressure = Math.min(1, this.pressure + FARMER.hitPressure);
    this.invulnerableUntil = this.time + 1.4;
    this.stumbleUntil = this.time + RUN.stumbleTime;
    this.spawnFeathers(10);
    this.player.vy = -320;
    this.player.onGround = false;
    if (this.lives <= 0 || this.pressure >= FARMER.catchPressure) {
      this.endRun(false);
    }
  }

  endRun(escaped) {
    this.over = true;
    this.escaped = escaped;
    this.caught = !escaped;
    if (escaped) this.score += 500;
  }
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
