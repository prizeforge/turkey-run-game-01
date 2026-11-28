// Everything Gobble Dash shows: the scrolling farm, the turkey and the farmer,
// the HUD, and the title, pause and end screens. It reads a World and draws it.

import { GROUND_Y, STAGES, TURKEY, VIEW } from './config.js';
import {
  drawBarn,
  drawCloud,
  drawCorn,
  drawFarmer,
  drawFence,
  drawHay,
  drawKnifeFall,
  drawKnifeSwing,
  drawOven,
  drawPie,
  drawPot,
  drawPumpkin,
  drawScarecrow,
  drawStalk,
  drawTree,
  drawTurkey,
} from './sprites.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

const OBSTACLE_DRAW = {
  fence: drawFence,
  hay: drawHay,
  pumpkin: drawPumpkin,
  stalk: drawStalk,
  scarecrow: drawScarecrow,
  oven: drawOven,
  pot: drawPot,
  knifeSwing: (ctx, x, y, w, h, o) => drawKnifeSwing(ctx, x, y, w, h, Math.sin(o.swingPhase) * 0.9),
  knifeFall: (ctx, x, y, w, h, o) => drawKnifeFall(ctx, x, y, w, h, o.falling ? o.y * 0.01 : 0),
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 700} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function outlineText(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 800} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 8);
  ctx.strokeStyle = 'rgba(60, 25, 5, 0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  drawWorld(world, screen) {
    const ctx = this.ctx;
    const stage = world.stage;
    const distance = world.distance;

    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

    // Sun and clouds, drifting slowly with the run.
    const sunX = 1080 - (distance * 2) % 200;
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(sunX, 90, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ctx.beginPath();
    ctx.arc(sunX, 90, 62, 0, Math.PI * 2);
    ctx.fill();
    const cloudOff = (world.time * 12) % 1400;
    drawCloud(ctx, 300 - cloudOff, 110, 1);
    drawCloud(ctx, 900 - cloudOff, 70, 0.7);
    drawCloud(ctx, 1500 - cloudOff, 150, 1.2);

    // Parallax hills and scenery, keyed to distance so the scene marches on.
    // Full ellipses centred just below the ground line: the ground rect drawn
    // later covers everything under it, leaving only the hilltops visible.
    const far = (distance * 18) % 1280;
    ctx.fillStyle = stage.hill;
    for (const hx of [200 - far, 200 - far + 1280, 900 - far, 900 - far + 1280]) {
      ctx.beginPath();
      ctx.ellipse(hx, GROUND_Y + 40, 430, 140, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const near = (distance * 50) % 1280;
    const wrapX = (base) => {
      const x = base - near;
      return x < -160 ? x + 1440 : x;
    };
    if (world.stageIndex === 0) {
      drawBarn(ctx, wrapX(1050), GROUND_Y - 30, 0.9);
      drawTree(ctx, wrapX(420), GROUND_Y - 10, 1, '#c2571b');
      drawTree(ctx, wrapX(1180), GROUND_Y - 10, 0.8, '#d9a441');
    } else if (world.stageIndex === 1) {
      drawTree(ctx, wrapX(300), GROUND_Y - 10, 1.1, '#8a4b1d');
      drawTree(ctx, wrapX(980), GROUND_Y - 10, 0.9, '#c2571b');
      drawBarn(ctx, wrapX(700), GROUND_Y - 30, 0.6);
    } else {
      // The kitchen: a warm house wall and a window with the oven glow.
      ctx.fillStyle = '#e8c9a0';
      ctx.fillRect(0, 300, VIEW.width, GROUND_Y - 300);
      ctx.fillStyle = '#7c4a26';
      ctx.fillRect(0, 296, VIEW.width, 8);
      const winX = wrapX(120);
      ctx.fillStyle = '#bfe3f0';
      ctx.fillRect(winX, 340, 130, 110);
      ctx.fillStyle = '#7c4a26';
      ctx.fillRect(winX + 60, 340, 10, 110);
      ctx.fillRect(winX, 390, 130, 10);
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = stage.groundDark;
    ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 12; i += 1) {
      const gx = ((i * 173 - distance * 50) % 1400 + 1400) % 1400 - 60;
      ctx.fillRect(gx, GROUND_Y + 34, 90, 6);
      ctx.fillRect(gx + 40, GROUND_Y + 78, 60, 5);
    }

    // Falling leaves.
    for (const leaf of world.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.sway + world.time);
      ctx.fillStyle = leaf.s % 2 > 1 ? '#d35400' : '#e67e22';
      ctx.fillRect(-leaf.s / 2, -leaf.s / 4, leaf.s, leaf.s / 2);
      ctx.restore();
    }

    // Pickups.
    for (const pk of world.pickups) {
      const bobY = pk.y + Math.sin(pk.bob) * 4;
      if (pk.kind === 'pie') drawPie(ctx, pk.x, bobY, pk.w, pk.h);
      else drawCorn(ctx, pk.x, bobY, pk.w, pk.h, pk.kind === 'golden');
    }

    // Obstacles.
    for (const o of world.obstacles) {
      const draw = OBSTACLE_DRAW[o.kind];
      if (draw) draw(ctx, o.x, o.y, o.w, o.h, o);
    }

    // The farmer, gaining as pressure rises, with a taunt when he is close.
    const farmerX = world.farmerX;
    if (farmerX > -110) {
      drawFarmer(ctx, farmerX, GROUND_Y - 100, 72, 100, world.time);
      if (world.pressure > 0.55 && screen === SCREEN_PLAY) {
        const bubbleX = farmerX + 90;
        ctx.fillStyle = '#fff';
        roundRect(ctx, bubbleX, GROUND_Y - 190, 190, 44, 12);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(bubbleX + 8, GROUND_Y - 148);
        ctx.lineTo(bubbleX + 26, GROUND_Y - 148);
        ctx.lineTo(bubbleX + 12, GROUND_Y - 132);
        ctx.closePath();
        ctx.fill();
        text(ctx, world.pressure > 0.8 ? 'GOTCHA SOON!' : 'COME BACK HERE!', bubbleX + 95, GROUND_Y - 168, 17, '#a93226', 'center', 800);
      }
    }

    // The turkey, flashing while invulnerable after a hit.
    const p = world.player;
    const blink = world.time < world.invulnerableUntil && Math.floor(world.time * 14) % 2 === 0;
    if (!blink) {
      drawTurkey(ctx, p.x, p.y, TURKEY.width, TURKEY.height, world.time, !p.onGround, p.ducking);
    }

    // Particles and floating score text.
    for (const pt of world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.max);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const f of world.floaters) {
      ctx.globalAlpha = Math.max(0, f.life / f.max);
      outlineText(ctx, f.text, f.x, f.y, 22, f.color, 'center', 800);
    }
    ctx.globalAlpha = 1;

    // Danger vignette when the farmer is nearly on the turkey.
    if (world.pressure > 0.7 && screen === SCREEN_PLAY) {
      const pulse = 0.12 + 0.08 * Math.sin(world.time * 8);
      const vig = ctx.createRadialGradient(640, 360, 260, 640, 360, 720);
      vig.addColorStop(0, 'rgba(192, 57, 43, 0)');
      vig.addColorStop(1, `rgba(192, 57, 43, ${pulse + 0.15})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      outlineText(ctx, "HE'S RIGHT BEHIND YOU!", 640, 120, 30, '#fff', 'center', 800);
    }
  }

  drawHud(world) {
    const ctx = this.ctx;
    // Top bar.
    ctx.fillStyle = 'rgba(60, 25, 5, 0.55)';
    roundRect(ctx, 16, 14, 420, 58, 14);
    ctx.fill();
    // Hearts.
    for (let i = 0; i < 3; i += 1) {
      const hx = 44 + i * 38;
      const hy = 43;
      ctx.fillStyle = i < world.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 10);
      ctx.bezierCurveTo(hx - 14, hy - 4, hx - 8, hy - 14, hx, hy - 6);
      ctx.bezierCurveTo(hx + 8, hy - 14, hx + 14, hy - 4, hx, hy + 10);
      ctx.fill();
    }
    text(ctx, `SCORE ${Math.floor(world.score)}`, 180, 32, 22, '#fff', 'left', 800);
    text(ctx, `BEST ${Math.floor(world.best || 0)}`, 180, 56, 14, '#ffd98a', 'left', 700);

    // Distance and stage, top right.
    ctx.fillStyle = 'rgba(60, 25, 5, 0.55)';
    roundRect(ctx, VIEW.width - 436, 14, 420, 58, 14);
    ctx.fill();
    text(ctx, world.stage.name, VIEW.width - 420, 32, 18, '#ffd98a', 'left', 800);
    text(ctx, `${Math.floor(world.distance)} m / ${1000} m`, VIEW.width - 420, 56, 15, '#fff', 'left', 700);
    // Escape progress bar.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, VIEW.width - 200, 26, 170, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#2ecc71';
    roundRect(ctx, VIEW.width - 200, 26, 170 * Math.min(1, world.distance / 1000), 12, 6);
    ctx.fill();
    text(ctx, 'FOREST', VIEW.width - 36, 56, 13, '#a9dfbf', 'right', 700);

    // Farmer pressure meter, bottom left.
    ctx.fillStyle = 'rgba(60, 25, 5, 0.55)';
    roundRect(ctx, 16, VIEW.height - 52, 300, 36, 12);
    ctx.fill();
    text(ctx, 'FARMER', 30, VIEW.height - 34, 14, '#fff', 'left', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 104, VIEW.height - 42, 190, 14, 7);
    ctx.fill();
    ctx.fillStyle = world.pressure > 0.7 ? '#e74c3c' : '#f39c12';
    roundRect(ctx, 104, VIEW.height - 42, 190 * world.pressure, 14, 7);
    ctx.fill();
  }

  drawTitle(world, best) {
    const ctx = this.ctx;
    this.drawWorld(world, SCREEN_TITLE);
    ctx.fillStyle = 'rgba(40, 16, 2, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    outlineText(ctx, 'GOBBLE DASH', 640, 150, 92, '#f7dc6f', 'center', 900);
    outlineText(ctx, 'THE GREAT TURKEY ESCAPE', 640, 222, 32, '#fff', 'center', 800);
    text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 640, 268, 22, '#ffe9b8', 'center', 600);

    // How to play card.
    ctx.fillStyle = 'rgba(255, 248, 230, 0.96)';
    roundRect(ctx, 300, 300, 680, 190, 18);
    ctx.fill();
    text(ctx, 'HOW TO PLAY', 640, 330, 22, '#a93226', 'center', 800);
    text(ctx, 'SPACE / CLICK / TAP  —  jump (twice for a double jump)', 640, 366, 20, '#5b3a1e', 'center', 600);
    text(ctx, 'DOWN  —  duck under the swinging carving knives', 640, 396, 20, '#5b3a1e', 'center', 600);
    text(ctx, 'Eat corn to slow the farmer. Dodge the oven and the knives.', 640, 426, 20, '#5b3a1e', 'center', 600);
    text(ctx, 'Run 1000 m to reach the forest. 3 stumbles = dinner.', 640, 456, 19, '#5b3a1e', 'center', 600);

    // Start button.
    ctx.fillStyle = '#c0392b';
    roundRect(ctx, 490, 520, 300, 64, 16);
    ctx.fill();
    ctx.fillStyle = '#922b21';
    roundRect(ctx, 490, 576, 300, 8, 4);
    ctx.fill();
    outlineText(ctx, 'START RUN  ▶', 640, 552, 28, '#fff', 'center', 800);
    text(ctx, 'or press SPACE', 640, 606, 17, '#fff', 'center', 600);
    if (best > 0) text(ctx, `Best score: ${Math.floor(best)}`, 640, 648, 18, '#ffd98a', 'center', 700);
    text(ctx, 'M — sound on/off', 640, 690, 15, 'rgba(255,255,255,0.75)', 'center', 600);
  }

  drawPause(world) {
    const ctx = this.ctx;
    this.drawWorld(world, SCREEN_PAUSE);
    ctx.fillStyle = 'rgba(40, 16, 2, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    outlineText(ctx, 'PAUSED', 640, 300, 64, '#fff', 'center', 900);
    text(ctx, 'Press P or SPACE to keep running', 640, 370, 22, '#ffe9b8', 'center', 600);
    text(ctx, `Score ${Math.floor(world.score)}  ·  ${Math.floor(world.distance)} m`, 640, 410, 20, '#fff', 'center', 700);
  }

  drawOver(world, best, isNewBest) {
    const ctx = this.ctx;
    this.drawWorld(world, SCREEN_OVER);
    const escaped = world.escaped;
    ctx.fillStyle = escaped ? 'rgba(20, 60, 25, 0.55)' : 'rgba(60, 10, 5, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    if (escaped) {
      outlineText(ctx, 'ESCAPED!', 640, 170, 88, '#2ecc71', 'center', 900);
      text(ctx, 'The turkey made it to the forest. Thanksgiving is cancelled.', 640, 232, 24, '#eafaf1', 'center', 600);
      text(ctx, 'The farmer is still out there, shaking his pitchfork.', 640, 266, 20, '#a9dfbf', 'center', 600);
    } else {
      outlineText(ctx, 'CAUGHT!', 640, 170, 88, '#e74c3c', 'center', 900);
      text(ctx, 'The farmer got you. Dinner is served... and it is you.', 640, 232, 24, '#fadbd8', 'center', 600);
      text(ctx, `You ran ${Math.floor(world.distance)} m of 1000 m. So close.`, 640, 266, 20, '#f5c6c0', 'center', 600);
    }

    ctx.fillStyle = 'rgba(255, 248, 230, 0.96)';
    roundRect(ctx, 390, 310, 500, 150, 18);
    ctx.fill();
    text(ctx, 'FINAL SCORE', 640, 340, 18, '#a93226', 'center', 800);
    outlineText(ctx, `${Math.floor(world.score)}`, 640, 388, 52, '#5b3a1e', 'center', 900);
    const stats = `Corn ${world.cornEaten}  ·  Dodged ${world.obstaclesDodged}  ·  Jumps ${world.jumps}`;
    text(ctx, stats, 640, 436, 19, '#5b3a1e', 'center', 600);
    if (isNewBest) outlineText(ctx, '★ NEW BEST! ★', 640, 297, 22, '#f39c12', 'center', 800);

    ctx.fillStyle = '#c0392b';
    roundRect(ctx, 490, 490, 300, 64, 16);
    ctx.fill();
    outlineText(ctx, 'RUN AGAIN  ↻', 640, 522, 28, '#fff', 'center', 800);
    text(ctx, 'or press R / SPACE', 640, 576, 17, '#fff', 'center', 600);
    text(ctx, `Best score: ${Math.floor(best)}`, 640, 620, 18, '#ffd98a', 'center', 700);
  }
}

export { STAGES };
