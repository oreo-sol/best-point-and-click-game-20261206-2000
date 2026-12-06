// Bootstrap: canvas setup, the game loop, and the mouse path into the world.
// The game is one 1280x720 view, scaled to fit the window, letterboxed on dark.
import { VIEW, WALK_SPEED } from './config.js';
import { newState } from './state.js';
import { currentHotspots } from './world.js';
import { draw } from './render.js';
import { cursorFor, handleClick, handleHover, handleKey, hoverLabel } from './input.js';
import { ensureAudio, startAmbience } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = newState();
// A read-only handle for play-testing and screenshots; the game never reads it back.
window.__warung = state;
let mouseX = -1;
let mouseY = -1;
let lastNarration = '';

/** Fit the 1280x720 view into the window, keeping its aspect. */
function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale);
  canvas.height = Math.round(VIEW.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}

/** Page coordinates into view coordinates, or null outside the canvas. */
function toView(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  if (x < 0 || x > VIEW.width || y < 0 || y > VIEW.height) return null;
  return { x, y };
}

/** Rara glides toward her target; the walk is short and never blocks a click. */
function stepWalk(dt) {
  const dx = state.raraTarget - state.raraX;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) state.raraX = state.raraTarget;
  else state.raraX += Math.sign(dx) * step;
}

/** The hover label beside the cursor: what this click will do. */
function drawCursorLabel() {
  if (mouseX < 0 || !state.hover) return;
  const label = hoverLabel(state);
  if (!label) return;
  const offCtx = ctx;
  offCtx.save();
  offCtx.scale(canvas.width / VIEW.width, canvas.height / VIEW.height);
  offCtx.font = 'bold 14px Georgia, serif';
  const w = offCtx.measureText(label).width + 20;
  const lx = Math.min(mouseX + 18, VIEW.width - w - 8);
  const ly = Math.max(mouseY - 34, 8);
  offCtx.fillStyle = 'rgba(20,12,28,0.9)';
  offCtx.beginPath();
  offCtx.roundRect(lx, ly, w, 26, 8);
  offCtx.fill();
  offCtx.fillStyle = '#ffe9a8';
  offCtx.textAlign = 'left';
  offCtx.fillText(label, lx + 10, ly + 18);
  offCtx.restore();
}

let lastTime = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  state.time = now;
  stepWalk(dt);
  const hotspots = currentHotspots(state);
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  draw(ctx, state, hotspots);
  canvas.style.cursor = cursorFor(state);
  drawCursorLabel();
  if (state.narration !== lastNarration) {
    lastNarration = state.narration;
    status.textContent = state.narration;
  }
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointermove', (event) => {
  const p = toView(event);
  if (!p) return;
  mouseX = p.x;
  mouseY = p.y;
  handleHover(state, p.x, p.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toView(event);
  if (!p) return;
  ensureAudio();
  startAmbience();
  handleClick(state, p.x, p.y);
  // A click can change the scene: refresh what the cursor is over right away.
  handleHover(state, p.x, p.y);
});

canvas.addEventListener('pointerleave', () => {
  mouseX = -1;
  mouseY = -1;
  state.hover = null;
});

window.addEventListener('keydown', (event) => {
  handleKey(state, event.key);
});

window.addEventListener('resize', resize);

// A ?shot= preset stages the game for a screenshot, from the game's own code.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

resize();
requestAnimationFrame(frame);
