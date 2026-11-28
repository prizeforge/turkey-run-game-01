// Gobble Dash: tuning, stages and shared constants for the turkey escape game.
// One file, one job: every number that shapes how the run feels lives here.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const TURKEY_X = 260;
export const ESCAPE_DISTANCE = 1000; // metres to the forest: reaching it wins the run
export const PIXELS_PER_METRE = 50;

export const TURKEY = {
  width: 86,
  height: 74,
  duckHeight: 46,
  gravity: 2400,
  jumpVelocity: -1100,
  doubleJumpVelocity: -900,
  maxFall: 1500,
};

export const RUN = {
  startSpeed: 330, // px per second at the farm gate
  speedPerMetre: 0.42, // the farmer's patience wears thin as the run goes on
  maxSpeed: 660,
  stumbleSlow: 0.62, // speed multiplier for a beat after a hit
  stumbleTime: 0.9,
};

// The farmer closes in when the turkey stumbles and falls back when it eats.
// At pressure 1 he grabs the turkey: caught, run over.
export const FARMER = {
  startPressure: 0.18,
  hitPressure: 0.34,
  cornRelief: 0.012,
  goldenRelief: 0.05,
  decayPerSecond: 0.008,
  catchPressure: 1,
};

export const LIVES = 3;

// Stages of the escape: farmyard, cornfield, kitchen, then the forest edge.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    to: 300,
    skyTop: '#f7b733',
    skyBottom: '#fde6a8',
    hill: '#c98a3d',
    ground: '#b5772f',
    groundDark: '#96601f',
    accent: '#7a4a21',
    spawnGap: [480, 720],
  },
  {
    name: 'THE CORNFIELD',
    from: 300,
    to: 700,
    skyTop: '#f08c1e',
    skyBottom: '#ffd98a',
    hill: '#a8642a',
    ground: '#9c6224',
    groundDark: '#7e4d18',
    accent: '#5f3a12',
    spawnGap: [540, 760],
  },
  {
    name: 'THE KITCHEN',
    from: 700,
    to: 1000,
    skyTop: '#e2703a',
    skyBottom: '#f7c873',
    hill: '#8a4b2d',
    ground: '#7c4a26',
    groundDark: '#5f3719',
    accent: '#3f2410',
    spawnGap: [560, 780],
  },
];

// Obstacle kinds. `h` is the height above the ground, `duck` means it hangs
// overhead and must be slid under instead of jumped over.
export const OBSTACLES = {
  fence: { width: 54, height: 62, duck: false, score: 15 },
  hay: { width: 74, height: 66, duck: false, score: 15 },
  pumpkin: { width: 56, height: 44, duck: false, score: 10 },
  stalk: { width: 60, height: 96, duck: false, score: 20 },
  scarecrow: { width: 66, height: 118, duck: false, score: 25 },
  oven: { width: 96, height: 128, duck: false, score: 30 },
  pot: { width: 70, height: 58, duck: false, score: 15 },
  knifeSwing: { width: 34, height: 150, duck: true, score: 30 },
  knifeFall: { width: 30, height: 92, duck: false, score: 30 },
};

export const PICKUPS = {
  corn: { width: 34, height: 46, points: 10 },
  golden: { width: 38, height: 50, points: 50 },
  pie: { width: 44, height: 34, points: 100 },
};

// Which obstacles each stage throws at the turkey, with weights.
export const STAGE_TABLES = [
  ['fence', 'fence', 'hay', 'pumpkin', 'pumpkin', 'hay'],
  ['stalk', 'scarecrow', 'pumpkin', 'hay', 'stalk', 'fence'],
  ['oven', 'pot', 'knifeSwing', 'knifeFall', 'oven', 'pot'],
];

export const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  duck: ['ArrowDown', 'KeyS'],
  start: ['Enter', 'Space'],
  restart: ['KeyR', 'Enter', 'Space'],
  pause: ['KeyP', 'Escape'],
  mute: ['KeyM'],
};
