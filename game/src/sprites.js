// Every picture in Gobble Dash is drawn with canvas paths: the turkey, the
// farmer, the obstacles, the pickups and the scenery. No image files at all,
// so the game is one self-contained set of static files.

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------- turkey

// The hero: a plump brown turkey with a fanned tail, mid-stride. `t` is the
// run cycle clock, `air` is true while jumping, `duck` while sliding low.
export function drawTurkey(ctx, x, y, w, h, t, air, duck) {
  const squash = air ? 1 : 1 + Math.sin(t * 14) * 0.03;
  const stretch = air ? 1.06 : 1 - Math.sin(t * 14) * 0.03;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(stretch, squash);
  ctx.translate(-w / 2, -h);

  const bodyY = duck ? 44 : 38;
  const bodyR = duck ? 26 : 30;

  // Fanned tail feathers, autumn colours, behind the body.
  const featherColors = ['#c2571b', '#e07b2a', '#8a4b1d', '#d9a441', '#b34a24'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    const fx = 18 + Math.cos(angle) * 34;
    const fy = bodyY - 6 + Math.sin(angle) * 34;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = featherColors[i];
    ellipse(ctx, 0, -12, 9, 20);
    ctx.fillStyle = '#f4d58d';
    ellipse(ctx, 0, -26, 4, 7);
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 30, bodyY, 30, bodyR);
  ctx.fillStyle = '#8f5a2b';
  ellipse(ctx, 34, bodyY + 4, 22, bodyR - 8);

  // Wing, flapping a little while running.
  const flap = air ? -0.5 : Math.sin(t * 14) * 0.18;
  ctx.save();
  ctx.translate(28, bodyY - 2);
  ctx.rotate(flap);
  ctx.fillStyle = '#5f3a17';
  ellipse(ctx, -6, 2, 16, 10);
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#8f5a2b';
  ctx.fillRect(52, bodyY - 34, 12, 30);
  ctx.fillStyle = '#a8642a';
  circle(ctx, 60, bodyY - 38, 13);
  // Beak.
  ctx.fillStyle = '#f39c12';
  poly(ctx, [[70, bodyY - 42], [84, bodyY - 36], [70, bodyY - 32]]);
  // Wattle.
  ctx.fillStyle = '#d63031';
  ellipse(ctx, 66, bodyY - 26, 4, 8);
  // Eye, wide with panic.
  ctx.fillStyle = '#fff';
  circle(ctx, 63, bodyY - 42, 4.5);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, 64.5, bodyY - 42, 2.2);

  // Legs: two-step run cycle, tucked while airborne, stretched while sliding.
  ctx.strokeStyle = '#e07b2a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const step = air ? 0.5 : Math.sin(t * 14);
  const legA = duck ? 14 : 16 + step * 10;
  const legB = duck ? -6 : 16 - step * 10;
  ctx.beginPath();
  ctx.moveTo(22, bodyY + bodyR - 6);
  ctx.lineTo(22 + legA * 0.4, 74);
  ctx.moveTo(38, bodyY + bodyR - 6);
  ctx.lineTo(38 + legB * 0.4, 74);
  ctx.stroke();
  // Feet.
  ctx.fillStyle = '#e07b2a';
  poly(ctx, [[18 + legA * 0.4, 74], [30 + legA * 0.4, 74], [24 + legA * 0.4, 70]]);
  poly(ctx, [[34 + legB * 0.4, 74], [46 + legB * 0.4, 74], [40 + legB * 0.4, 70]]);

  ctx.restore();
}

// ---------------------------------------------------------------- farmer

// The villain: a red-shirted farmer in blue overalls and a straw hat, waving
// a pitchfork and gaining on the turkey. `t` is his run cycle.
export function drawFarmer(ctx, x, y, w, h, t) {
  const bob = Math.abs(Math.sin(t * 12)) * 3;
  ctx.save();
  ctx.translate(x, y - bob);

  // Legs, pumping hard.
  const step = Math.sin(t * 12);
  ctx.strokeStyle = '#2c4a7c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, 52);
  ctx.lineTo(28 + step * 12, 96);
  ctx.moveTo(44, 52);
  ctx.lineTo(44 - step * 12, 96);
  ctx.stroke();

  // Overalls.
  ctx.fillStyle = '#2c4a7c';
  ctx.fillRect(18, 34, 36, 26);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(14, 14, 44, 24);
  // Overall straps.
  ctx.fillStyle = '#2c4a7c';
  ctx.fillRect(20, 14, 7, 22);
  ctx.fillRect(45, 14, 7, 22);

  // Arm reaching forward with the pitchfork.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(52, 24);
  ctx.lineTo(72, 8 + Math.sin(t * 12) * 3);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a8d91';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(70, 2);
  ctx.lineTo(86, -26);
  ctx.moveTo(78, 4);
  ctx.lineTo(94, -24);
  ctx.moveTo(86, 6);
  ctx.lineTo(102, -22);
  ctx.moveTo(70, 2);
  ctx.lineTo(102, -22);
  ctx.stroke();

  // Head with straw hat and furious moustache.
  ctx.fillStyle = '#e8b88a';
  circle(ctx, 36, 4, 13);
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, 36, -6, 22, 6);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 36, -8, 13, 5);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(28, 2, 16, 3);
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, 31, 2, 1.8);
  circle(ctx, 41, 2, 1.8);

  ctx.restore();
}

// ------------------------------------------------------------- obstacles

export function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x + 4, y + 8, w - 8, 8);
  ctx.fillRect(x + 4, y + h - 18, w - 8, 8);
  ctx.fillStyle = '#6f4520';
  ctx.fillRect(x + 6, y, 8, h);
  ctx.fillRect(x + w - 14, y, 8, h);
  ctx.fillStyle = '#a06a35';
  poly(ctx, [[x + 6, y], [x + 14, y], [x + 10, y - 8]]);
  poly(ctx, [[x + w - 14, y], [x + w - 6, y], [x + w - 10, y - 8]]);
}

export function drawHay(ctx, x, y, w, h) {
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.strokeStyle = '#b9822e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 6, (h / 2 - 6) * (1 - Math.abs(i) * 0.18), 0, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x + w / 2 - 3, y + 2, 6, h - 4);
}

export function drawPumpkin(ctx, x, y, w, h) {
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.fillStyle = '#d35400';
  ellipse(ctx, x + w / 2 - w * 0.22, y + h / 2, w * 0.16, h / 2 - 2);
  ellipse(ctx, x + w / 2 + w * 0.22, y + h / 2, w * 0.16, h / 2 - 2);
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(x + w / 2 - 3, y - 8, 6, 12);
  ctx.fillStyle = '#1a1a1a';
  poly(ctx, [[x + 14, y + 14], [x + 24, y + 14], [x + 19, y + 22]]);
  poly(ctx, [[x + w - 24, y + 14], [x + w - 14, y + 14], [x + w - 19, y + 22]]);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + h - 12);
  ctx.lineTo(x + w - 14, y + h - 12);
  ctx.stroke();
}

export function drawStalk(ctx, x, y, w, h) {
  ctx.strokeStyle = '#27ae60';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h);
  ctx.lineTo(x + w / 2, y);
  ctx.stroke();
  ctx.fillStyle = '#2ecc71';
  for (let i = 0; i < 4; i += 1) {
    const ly = y + 14 + i * 20;
    ctx.save();
    ctx.translate(x + w / 2, ly);
    ctx.rotate(i % 2 === 0 ? -0.7 : 0.7);
    ellipse(ctx, i % 2 === 0 ? -14 : 14, 0, 16, 5);
    ctx.restore();
  }
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, x + w / 2 - 8, y + 12, 8, 16);
  ellipse(ctx, x + w / 2 + 8, y + 12, 8, 16);
}

export function drawScarecrow(ctx, x, y, w, h) {
  ctx.strokeStyle = '#6f4520';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 20);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 6, y + 44);
  ctx.lineTo(x + w - 6, y + 44);
  ctx.stroke();
  ctx.fillStyle = '#7f8c8d';
  ctx.fillRect(x + 8, y + 40, w - 16, 34);
  ctx.fillStyle = '#e8b88a';
  circle(ctx, x + w / 2, y + 14, 12);
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, x + w / 2, y + 4, 20, 5);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, x + w / 2 - 5, y + 12, 1.8);
  circle(ctx, x + w / 2 + 5, y + 12, 1.8);
}

export function drawOven(ctx, x, y, w, h) {
  ctx.fillStyle = '#5b3a29';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8a8d91';
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = '#2c1a12';
  ctx.fillRect(x + 14, y + 30, w - 28, h - 52);
  // Fire glow inside.
  ctx.fillStyle = '#e67e22';
  poly(ctx, [[x + 24, y + h - 24], [x + 34, y + h - 52], [x + 44, y + h - 24]]);
  poly(ctx, [[x + w - 44, y + h - 24], [x + w - 34, y + h - 56], [x + w - 24, y + h - 24]]);
  ctx.fillStyle = '#f2c14e';
  circle(ctx, x + w / 2, y + h - 30, 7);
  ctx.fillStyle = '#c0392b';
  circle(ctx, x + 16, y + 14, 5);
  ctx.fillStyle = '#fff';
  circle(ctx, x + 16, y + 14, 2);
}

export function drawPot(ctx, x, y, w, h) {
  ctx.fillStyle = '#34495e';
  ellipse(ctx, x + w / 2, y + h - 8, w / 2, 14);
  ctx.fillRect(x + 4, y + 10, w - 8, h - 18);
  ctx.fillStyle = '#2ecc71';
  ellipse(ctx, x + w / 2, y + 12, w / 2 - 6, 8);
  ctx.fillStyle = '#e67e22';
  circle(ctx, x + w / 2 - 10, y + 8, 4);
  circle(ctx, x + w / 2 + 12, y + 6, 4);
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 18);
  ctx.lineTo(x - 10, y + 10);
  ctx.moveTo(x + w, y + 18);
  ctx.lineTo(x + w + 10, y + 10);
  ctx.stroke();
}

// A carving knife hanging from above, swinging like a pendulum. `swing` is
// its current angle in radians; the blade hangs below the pivot.
export function drawKnifeSwing(ctx, x, y, w, h, swing) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  ctx.rotate(swing);
  ctx.strokeStyle = '#8a8d91';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 62);
  ctx.stroke();
  ctx.fillStyle = '#d7dbdd';
  poly(ctx, [[-7, 62], [7, 62], [10, 128], [0, 146], [-10, 128]]);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-5, 52, 10, 14);
  ctx.restore();
}

// A knife tumbling down from the sky.
export function drawKnifeFall(ctx, x, y, w, h, rot) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.fillStyle = '#d7dbdd';
  poly(ctx, [[-6, -34], [6, -34], [8, 18], [0, 34], [-8, 18]]);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-5, -46, 10, 14);
  ctx.restore();
}

// --------------------------------------------------------------- pickups

export function drawCorn(ctx, x, y, w, h, golden) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(Math.sin(y * 0.01) * 0.08);
  ctx.fillStyle = golden ? '#f7dc6f' : '#f2c14e';
  ellipse(ctx, 0, 0, w / 2 - 4, h / 2 - 2);
  ctx.fillStyle = golden ? '#d4ac0d' : '#d9a441';
  for (let row = -1; row <= 1; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      circle(ctx, col * 8, row * 11, 2.4);
    }
  }
  ctx.fillStyle = '#27ae60';
  poly(ctx, [[-4, h / 2 - 4], [4, h / 2 - 4], [0, h / 2 + 12]]);
  ctx.restore();
}

export function drawPie(ctx, x, y, w, h) {
  ctx.fillStyle = '#d35400';
  poly(ctx, [[-w / 2, h / 2], [w / 2, h / 2], [0, -h / 2]]);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.fillStyle = '#e67e22';
  poly(ctx, [[-w / 2 + 2, h / 2 - 4], [w / 2 - 2, h / 2 - 4], [0, -h / 2 + 4]]);
  ctx.fillStyle = '#f9e79f';
  ellipse(ctx, 0, -2, 8, 5);
  ctx.fillStyle = '#c0392b';
  circle(ctx, -6, 6, 2.5);
  circle(ctx, 6, 8, 2.5);
  ctx.restore();
}

// --------------------------------------------------------------- scenery

export function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a93226';
  ctx.fillRect(-70, -60, 140, 90);
  poly(ctx, [[-82, -58], [0, -110], [82, -58]]);
  ctx.fillStyle = '#7b241c';
  poly(ctx, [[-82, -58], [0, -110], [82, -58]]);
  ctx.fillStyle = '#f9e79f';
  ctx.fillRect(-22, -8, 44, 38);
  ctx.strokeStyle = '#f9e79f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, -8);
  ctx.lineTo(22, 30);
  ctx.moveTo(22, -8);
  ctx.lineTo(-22, 30);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  circle(ctx, -48, -34, 6);
  circle(ctx, 48, -34, 6);
  ctx.restore();
}

export function drawTree(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6f4520';
  ctx.fillRect(-6, -30, 12, 60);
  ctx.fillStyle = color || '#c2571b';
  circle(ctx, 0, -48, 26);
  circle(ctx, -20, -34, 18);
  circle(ctx, 20, -34, 18);
  ctx.restore();
}

export function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  circle(ctx, 0, 0, 22);
  circle(ctx, 24, -6, 18);
  circle(ctx, -24, -4, 16);
  ellipse(ctx, 0, 8, 38, 12);
  ctx.restore();
}
