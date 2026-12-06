// The painter: every pixel of Warung Senja is drawn here in code — dusk sky, string
// lights, the stall, Rara and Ibu Sari — no image files, no borrowed art.
import { ITEMS, PALETTE, VIEW } from './config.js';
import { OBJECTIVES } from './config.js';
import { endingText, winTitle } from './state.js';

const { width: W, height: H } = VIEW;

/** Rounded rectangle path, for panels and buttons. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A soft radial glow, for lanterns and the cupboard's warm light. */
function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** A paper lantern: glowing circle with ribs and a tassel. */
function lantern(ctx, x, y, r, time, phase) {
  const sway = Math.sin(time / 900 + phase) * 3;
  glow(ctx, x + sway, y, r * 2.4, '#ffb347', 0.5);
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(x + sway, y, r, r * 1.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,0,0.55)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + sway, y, Math.abs(i) * r * 0.32, r * 1.15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x + sway - 3, y + r * 1.15, 6, 14);
}

/** A string of warm bulbs sagging between two points. */
function stringLights(ctx, x0, y0, x1, y1, time) {
  ctx.strokeStyle = '#2a1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 42, x1, y1);
  ctx.stroke();
  const bulbs = 9;
  for (let i = 1; i < bulbs; i += 1) {
    const t = i / bulbs;
    const bx = x0 + (x1 - x0) * t;
    const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + 42) + t * t * y1;
    const twinkle = 0.75 + 0.25 * Math.sin(time / 300 + i * 1.7);
    glow(ctx, bx, by + 8, 16, '#ffd27a', 0.55 * twinkle);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(bx, by + 8, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Rara, the tea seller: red kebaya, hair in a bun, readable by silhouette. */
function drawRara(ctx, x, groundY, time, walking) {
  const bob = walking ? Math.abs(Math.sin(time / 90)) * 3 : Math.sin(time / 700) * 1.5;
  const y = groundY - bob;
  // Kebaya body
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.quadraticCurveTo(x - 30, y - 78, x - 12, y - 88);
  ctx.lineTo(x + 12, y - 88);
  ctx.quadraticCurveTo(x + 30, y - 78, x + 34, y);
  ctx.closePath();
  ctx.fill();
  // Sash
  ctx.fillStyle = '#f2e3c6';
  ctx.fillRect(x - 34, y - 34, 68, 10);
  // Arms reaching to the counter
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 72);
  ctx.quadraticCurveTo(x - 44, y - 40, x - 30, y - 18);
  ctx.moveTo(x + 26, y - 72);
  ctx.quadraticCurveTo(x + 44, y - 40, x + 30, y - 18);
  ctx.stroke();
  // Head and bun
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(x, y - 104, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x, y - 110, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 126, 8, 0, Math.PI * 2);
  ctx.fill();
  // Smile
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 100, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

/** Ibu Sari, seated at her table: purple shawl, grey bun, a lifetime of opinions. */
function drawSari(ctx, x, groundY, time) {
  const y = groundY + Math.sin(time / 800) * 1.2;
  // Shawl body
  ctx.fillStyle = '#6d4c93';
  ctx.beginPath();
  ctx.moveTo(x - 40, y);
  ctx.quadraticCurveTo(x - 38, y - 66, x - 14, y - 76);
  ctx.lineTo(x + 14, y - 76);
  ctx.quadraticCurveTo(x + 38, y - 66, x + 40, y);
  ctx.closePath();
  ctx.fill();
  // Shawl fringe
  ctx.fillStyle = '#8e6bb5';
  for (let i = -3; i <= 3; i += 1) ctx.fillRect(x + i * 11 - 3, y - 6, 5, 12);
  // Head, grey bun, glasses
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(x, y - 90, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc8bd';
  ctx.beginPath();
  ctx.arc(x, y - 96, 16, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 6, y - 110, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 6, y - 90, 5, 0, Math.PI * 2);
  ctx.arc(x + 7, y - 90, 5, 0, Math.PI * 2);
  ctx.moveTo(x - 1, y - 90);
  ctx.lineTo(x + 2, y - 90);
  ctx.stroke();
}

/** The brass kettle, with steam that curls while the game runs. */
function drawKettle(ctx, x, y, time) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 58);
  ctx.quadraticCurveTo(x, y + 20, x + 18, y + 6);
  ctx.lineTo(x + 62, y + 6);
  ctx.quadraticCurveTo(x + 80, y + 20, x + 72, y + 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x + 28, y - 4, 24, 12);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 72, y + 22);
  ctx.quadraticCurveTo(x + 92, y + 8, x + 86, y - 6);
  ctx.stroke();
  // Steam
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const phase = (time / 1400 + i / 3) % 1;
    const sx = x + 30 + i * 12 + Math.sin(time / 500 + i) * 4;
    const sy = y - 6 - phase * 34;
    ctx.globalAlpha = 0.6 * (1 - phase);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 6, sy - 8, sx - 2, sy - 16);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** The sugar tin: red, round, labelled in Rara's handwriting. */
function drawSugarTin(ctx, x, y) {
  ctx.fillStyle = '#a93226';
  roundRect(ctx, x, y, 52, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  roundRect(ctx, x + 6, y + 12, 40, 20, 3);
  ctx.fill();
  ctx.fillStyle = '#a93226';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULA', x + 26, y + 26);
  ctx.fillStyle = '#d9a441';
  roundRect(ctx, x - 2, y - 6, 56, 10, 5);
  ctx.fill();
}

/** The stall at dusk: awning, counter, jars, menu board, cupboard, table, both women. */
function drawStall(ctx, state) {
  const { time } = state;
  const f = state.flags;
  // Dusk sky and low sun
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.duskTop);
  sky.addColorStop(0.55, PALETTE.duskMid);
  sky.addColorStop(1, PALETTE.duskLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 430);
  glow(ctx, 1080, 330, 150, '#ffcf7a', 0.55);
  ctx.fillStyle = '#ffd98f';
  ctx.beginPath();
  ctx.arc(1080, 330, 42, 0, Math.PI * 2);
  ctx.fill();
  // Rooftops in the distance
  ctx.fillStyle = '#3a2350';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.lineTo(120, 250); ctx.lineTo(240, 330); ctx.lineTo(360, 270);
  ctx.lineTo(520, 330); ctx.lineTo(700, 260); ctx.lineTo(880, 330);
  ctx.lineTo(1040, 280); ctx.lineTo(1280, 330); ctx.lineTo(1280, 430); ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();
  // Stall back wall
  ctx.fillStyle = '#4a2c1c';
  ctx.fillRect(40, 120, 1200, 340);
  ctx.fillStyle = '#5a3a26';
  for (let x = 60; x < 1240; x += 46) ctx.fillRect(x, 120, 4, 340);
  // Striped awning
  for (let i = 0; i < 16; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
    ctx.beginPath();
    ctx.moveTo(40 + i * 75, 118);
    ctx.lineTo(115 + i * 75, 118);
    ctx.lineTo(108 + i * 75, 178);
    ctx.lineTo(47 + i * 75, 178);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#7a2a2a';
  ctx.fillRect(40, 108, 1200, 12);
  // Menu board
  ctx.fillStyle = '#2c1e14';
  roundRect(ctx, 828, 148, 164, 152, 8);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  roundRect(ctx, 828, 148, 164, 152, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('MENU', 910, 176);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Jasmine tea', 910, 202);
  ctx.fillText('Ginger tea', 910, 224);
  ctx.fillText('Teh tarik', 910, 246);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = '#ffb347';
  ctx.fillText('Darma\u2019s usual \u00b7 2 sugars', 910, 274);
  // Cupboard on the back wall, glowing when open
  if (f.cupboard) glow(ctx, 1069, 384, 110, '#ffd27a', 0.5);
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, 998, 298, 142, 172, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  roundRect(ctx, 998, 298, 142, 172, 6);
  ctx.stroke();
  if (f.cupboard) {
    // Open door, warm inside, the lucky cup on the middle shelf
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(1006, 306, 60, 156);
    ctx.fillStyle = '#ffd98f';
    ctx.fillRect(1006, 306, 60, 156);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(1006, 380, 126, 6);
    if (!f.cup) drawLuckyCup(ctx, 1069, 330);
  } else {
    ctx.strokeStyle = '#3a2412';
    ctx.beginPath();
    ctx.moveTo(1069, 306);
    ctx.lineTo(1069, 462);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1058, 384, 7, 0, Math.PI * 2);
    ctx.arc(1080, 384, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // The alley door at the stall's far end, dark and inviting trouble
  ctx.fillStyle = '#1c1420';
  ctx.fillRect(1178, 248, 96, 312);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 4;
  ctx.strokeRect(1178, 248, 96, 312);
  ctx.fillStyle = '#2e2233';
  ctx.fillRect(1190, 270, 72, 200);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1252, 420, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ALLEY', 1226, 440);
  // String lights and lanterns
  stringLights(ctx, 60, 130, 640, 150, time);
  stringLights(ctx, 640, 150, 1220, 128, time);
  lantern(ctx, 120, 210, 22, time, 0);
  lantern(ctx, 1180, 200, 20, time, 2.1);
  // Counter
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(60, 470, 1160, 26);
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(60, 496, 1160, 124);
  ctx.fillStyle = '#4a2c1c';
  for (let x = 90; x < 1220; x += 90) ctx.fillRect(x, 496, 5, 124);
  // Tea jars on the counter
  const jarColors = ['#7fb069', '#e07a5f', '#f2cc8f', '#81b29a'];
  for (let i = 0; i < 4; i += 1) {
    const jx = 566 + i * 34;
    ctx.fillStyle = jarColors[i];
    roundRect(ctx, jx, 416, 26, 54, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(jx + 5, 422, 5, 42);
  }
  // Kettle and sugar tin
  drawKettle(ctx, 418, 412, time);
  if (!f.sugar) drawSugarTin(ctx, 764, 424);
  // Sari's table and the empty chair
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath();
  ctx.ellipse(200, 505, 130, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(192, 505, 16, 45);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(160, 497, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.arc(160, 493, 11, 0, Math.PI * 2);
  ctx.fill();
  // Empty chair: Darma's place, one cup missing
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(310, 565); ctx.lineTo(310, 468);
  ctx.moveTo(370, 565); ctx.lineTo(370, 468);
  ctx.moveTo(306, 505); ctx.lineTo(374, 505);
  ctx.stroke();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(300, 497, 80, 12);
  // The women
  drawSari(ctx, 186, 505, time);
  const walking = Math.abs(state.raraX - state.raraTarget) > 4;
  drawRara(ctx, state.raraX, 470, time, walking);
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(state.raraX, 472, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The dark alley behind the stall: brick, one lantern, a mat, a note, a cat. */
function drawAlley(ctx, state) {
  const { time } = state;
  const f = state.flags;
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#0d1226');
  sky.addColorStop(1, '#1d2440');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Brick wall
  ctx.fillStyle = '#2e2233';
  ctx.fillRect(0, 60, W, 420);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 80; y < 480; y += 36) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (y % 72 === 0 ? 0 : 40); x < W; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 36); ctx.stroke();
    }
  }
  // Ground
  ctx.fillStyle = '#171a26';
  ctx.fillRect(0, 480, W, 240);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 12; i += 1) ctx.fillRect((i * 173) % 1280, 500 + (i * 37) % 180, 60, 4);
  // Back door to the stall, warm light spilling out
  glow(ctx, 114, 380, 130, '#ffb347', 0.35);
  ctx.fillStyle = '#5a3a26';
  ctx.fillRect(58, 198, 112, 362);
  ctx.strokeStyle = '#2c1a10';
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 198, 112, 362);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(152, 380, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG', 114, 240);
  // Paper lantern
  lantern(ctx, 1038, 170, 24, time, 1.2);
  // Doormat, with something blue underneath until it is found
  ctx.fillStyle = '#7a5a34';
  roundRect(ctx, 516, 478, 188, 56, 8);
  ctx.fill();
  ctx.strokeStyle = '#4a3517';
  ctx.lineWidth = 3;
  roundRect(ctx, 516, 478, 188, 56, 8);
  ctx.stroke();
  if (!f.scarf) {
    ctx.fillStyle = '#2e5fa3';
    ctx.beginPath();
    ctx.moveTo(540, 478);
    ctx.quadraticCurveTo(600, 462, 660, 478);
    ctx.lineTo(660, 488);
    ctx.quadraticCurveTo(600, 474, 540, 488);
    ctx.closePath();
    ctx.fill();
  }
  // The folded note, pinned to the wall
  if (!f.note) {
    ctx.fillStyle = PALETTE.paper;
    ctx.save();
    ctx.translate(913, 262);
    ctx.rotate(0.06);
    ctx.fillRect(-32, -42, 64, 84);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(-24, i * 16); ctx.lineTo(24, i * 16); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#a93226';
    ctx.beginPath();
    ctx.arc(913, 218, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#a93226';
    ctx.beginPath();
    ctx.arc(913, 218, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The alley cat, supervising
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.ellipse(354, 505, 52, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(398, 482, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(384, 468); ctx.lineTo(388, 450); ctx.lineTo(396, 466);
  ctx.moveTo(402, 466); ctx.lineTo(410, 450); ctx.lineTo(412, 466);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(392, 478, 3, 0, Math.PI * 2);
  ctx.arc(404, 478, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a3a44';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(306, 498);
  ctx.quadraticCurveTo(280, 466, 292, 442);
  ctx.stroke();
  // Rara, smaller here, at the alley's edge
  drawRara(ctx, 790, 530, time, false);
}

/** The lucky cup itself: white porcelain, blue flowers, one chip on the rim. */
function drawLuckyCup(ctx, x, y) {
  ctx.fillStyle = '#f7f2e6';
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.quadraticCurveTo(x - 16, y + 22, x, y + 22);
  ctx.quadraticCurveTo(x + 16, y + 22, x + 16, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  for (let i = 0; i < 3; i += 1) {
    const px = x - 10 + i * 10;
    ctx.beginPath();
    ctx.arc(px, y + 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#2e5fa3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 16, y + 10, 8, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.arc(x + 12, y - 1, 3, 0, Math.PI * 2);
  ctx.fill();
}

/** A tiny icon for one inventory item, drawn in code. */
function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'cup' || id === 'lucky') {
    drawLuckyCup(ctx, 32, 22);
  } else if (id === 'sugar') {
    drawSugarTin(ctx, 6, 12);
  } else if (id === 'tea') {
    ctx.fillStyle = '#f7f2e6';
    ctx.beginPath();
    ctx.moveTo(16, 18);
    ctx.quadraticCurveTo(16, 44, 32, 44);
    ctx.quadraticCurveTo(48, 44, 48, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b5762a';
    ctx.fillRect(18, 20, 28, 20);
    ctx.strokeStyle = '#f7f2e6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(48, 30, 8, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(24, 24, 10, 0, Math.PI * 2);
    ctx.moveTo(32, 30);
    ctx.lineTo(52, 50);
    ctx.moveTo(44, 42);
    ctx.lineTo(50, 36);
    ctx.moveTo(48, 46);
    ctx.lineTo(54, 40);
    ctx.stroke();
  } else if (id === 'scarf') {
    ctx.fillStyle = '#2e5fa3';
    ctx.beginPath();
    ctx.moveTo(10, 26);
    ctx.quadraticCurveTo(32, 14, 54, 26);
    ctx.lineTo(50, 40);
    ctx.quadraticCurveTo(32, 30, 14, 40);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'coins') {
    ctx.fillStyle = '#d9a441';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(24 + i * 8, 40 - i * 8, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.arc(24, 40, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'note') {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(16, 10, 32, 44);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(21, 22 + i * 9); ctx.lineTo(43, 22 + i * 9); ctx.stroke();
    }
  }
  ctx.restore();
}

/** Pulsing sparkles over the hotspots that matter right now: they must look usable. */
function drawGlints(ctx, state, hotspots) {
  const { time } = state;
  const important = state.scene === 'stall'
    ? ['sugar', 'sugarSpot', 'kettle', 'sari', 'cupboard', 'alley']
    : ['doormat', 'note', 'cat', 'back'];
  for (const h of hotspots) {
    if (!important.includes(h.id)) continue;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 0.55 + 0.45 * Math.sin(time / 350 + h.x);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('\u2726', cx, h.y - 6);
    ctx.restore();
    if (state.hover && state.hover.id === h.id) {
      ctx.strokeStyle = 'rgba(255,233,168,0.9)';
      ctx.lineWidth = 3;
      roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
      ctx.stroke();
    }
  }
}

/** Top-left title and top-right objectives checklist. */
function drawChrome(ctx, state) {
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20,12,28,0.72)';
  roundRect(ctx, 14, 12, 330, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('WARUNG SENJA', 26, 32);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('The Last Cup \u2014 a point & click tale', 26, 50);

  const done = OBJECTIVES.filter((o) => o.done(state.flags)).length;
  ctx.fillStyle = 'rgba(20,12,28,0.72)';
  roundRect(ctx, 960, 12, 306, 30 + OBJECTIVES.length * 24, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`Tonight\u2019s list \u2014 ${done}/${OBJECTIVES.length}`, 974, 34);
  ctx.font = '13px Georgia, serif';
  OBJECTIVES.forEach((o, i) => {
    const y = 56 + i * 24;
    const isDone = o.done(state.flags);
    ctx.fillStyle = isDone ? '#7fb069' : PALETTE.paper;
    ctx.fillText(`${isDone ? '\u2713' : '\u25cb'}  ${o.label}`, 974, y);
  });
}

/** The inventory strip along the bottom: every carried object, named on hover. */
function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,28,0.82)';
  ctx.fillRect(0, 652, W, 68);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Satchel', 18, 676);
  state.inventory.forEach((id, i) => {
    const x = 96 + i * 92;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255,179,71,0.35)' : 'rgba(247,234,208,0.12)';
    roundRect(ctx, x, 658, 84, 56, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffb347' : 'rgba(247,234,208,0.4)';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, x, 658, 84, 56, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 4, 658, 56);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + 42, 708);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(247,234,208,0.65)';
  ctx.font = 'italic 12px Georgia, serif';
  const hint = state.selected
    ? `${ITEMS[state.selected].name}: ${ITEMS[state.selected].blurb} (click again to put it away)`
    : 'Click an object to pick it up, then click where to use it.';
  ctx.fillText(hint, 96 + state.inventory.length * 92 + 8, 692);
}

/** The dialogue bar: a speaker, their line, and Rara's narration when nobody talks. */
function drawDialogue(ctx, state) {
  const d = state.dialogue;
  const speaker = d ? d.speaker : 'Rara';
  const line = d ? (d.lines[d.index ?? 0] ?? '') : state.narration;
  ctx.fillStyle = 'rgba(20,12,28,0.82)';
  roundRect(ctx, 14, 540, 1252, 100, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,179,71,0.5)';
  ctx.lineWidth = 1;
  roundRect(ctx, 14, 540, 1252, 100, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(speaker, 32, 566);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, line, 32, 592, 1216, 22);
  if (d) {
    ctx.fillStyle = 'rgba(247,234,208,0.65)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(d.index + 1 < d.lines.length ? 'click to continue \u25b8' : 'click to close \u2715', 1248, 628);
    ctx.textAlign = 'left';
  }
}

/** Word-wrap a line into the dialogue bar. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line !== '') ctx.fillText(line, x, cy);
}

/** The win banner: the ending, and the choice to play the evening again. */
function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(10,6,16,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#241a12';
  roundRect(ctx, 290, 180, 700, 300, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 180, 700, 300, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(winTitle(state), 640, 240);
  drawLuckyCup(ctx, 624, 268);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '17px Georgia, serif';
  wrapTextCentered(ctx, endingText(state), 640, 330, 620, 26);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Click anywhere to play the evening again', 640, 452);
}

function wrapTextCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  const flush = (l) => { if (l !== '') ctx.fillText(l, cx, cy); cy += lineHeight; };
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      flush(line);
      line = word;
    } else {
      line = test;
    }
  }
  flush(line);
}

/**
 * Draw one frame: scene, glints, chrome, inventory, dialogue, and the win banner.
 * `hotspots` is passed in so the painter and the input layer agree on what is clickable.
 */
export function draw(ctx, state, hotspots) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'alley') drawAlley(ctx, state);
  else drawStall(ctx, state);
  drawGlints(ctx, state, hotspots);
  drawChrome(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.toast && state.time < state.toastUntil) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,12,28,0.85)';
    const tw = ctx.measureText(state.toast).width + 36;
    roundRect(ctx, 640 - tw / 2, 496, tw, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(state.toast, 640, 518);
  }
  if (state.flags.won && !state.dialogue) drawWin(ctx, state);
}

export { drawItemIcon, drawLuckyCup };
