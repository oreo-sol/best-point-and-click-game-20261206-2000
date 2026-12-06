// Input: the mouse path. Hover says what will answer back, a click answers at once.
// Coordinates are translated from the page into the game's 1280x720 view.
import { hotspotAt } from './world.js';
import { ensureAudio, playSound, toggleMute } from './audio.js';
import { ITEMS } from './config.js';
import { newState } from './state.js';

/** The inventory slot under a point, or null. Slots are laid out by render.js. */
function inventorySlotAt(state, x, y) {
  if (y < 658 || y > 714) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 96 + i * 92;
    if (x >= sx && x <= sx + 84) return state.inventory[i];
  }
  return null;
}

/** Advance an open conversation one line, closing it at the end. */
function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  d.index += 1;
  playSound('click');
  if (d.index >= d.lines.length) state.dialogue = null;
  return true;
}

/** Handle a click at view coordinates. Returns true when the click did something. */
export function handleClick(state, x, y) {
  ensureAudio();
  // A won game restarts on any click.
  if (state.flags.won && !state.dialogue) {
    const fresh = newState();
    Object.assign(state, fresh);
    state.shot = null;
    return true;
  }
  // A conversation eats the click: one line at a time.
  if (state.dialogue) return advanceDialogue(state);
  // The inventory strip: pick an object up, or put it away again.
  const slot = inventorySlotAt(state, x, y);
  if (slot !== null) {
    state.selected = state.selected === slot ? null : slot;
    playSound('click');
    return true;
  }
  // A hotspot: walk there and use it, at once.
  const hot = hotspotAt(state, x, y);
  if (hot) {
    hot.act(state);
    return true;
  }
  // Empty space: Rara strolls over, curious.
  if (state.scene === 'stall' && y > 460 && y < 540) {
    state.raraTarget = Math.max(180, Math.min(1120, x));
    playSound('step');
    return true;
  }
  return false;
}

/** Handle a mouse move at view coordinates: hover glow and cursor label. */
export function handleHover(state, x, y) {
  if (state.dialogue || state.flags.won) {
    state.hover = null;
    return;
  }
  const slot = inventorySlotAt(state, x, y);
  if (slot !== null) {
    state.hover = { id: `inv-${slot}`, x: 96 + state.inventory.indexOf(slot) * 92, y: 658, w: 84, h: 56, label: state.selected === slot ? 'Put it away' : `Use the ${ITEMS[slot].name}` };
    return;
  }
  const hot = hotspotAt(state, x, y);
  state.hover = hot;
}

/** The cursor the game wants: a pointer over anything usable, default elsewhere. */
export function cursorFor(state) {
  if (state.dialogue || state.flags.won) return 'pointer';
  return state.hover ? 'pointer' : 'default';
}

/** The hover label drawn beside the cursor: what this click will do. */
export function hoverLabel(state) {
  if (!state.hover) return null;
  if (state.hover.id.startsWith('inv-')) return state.hover.label;
  return state.hover.label;
}

/** Keyboard: M mutes, Esc closes a conversation. */
export function handleKey(state, key) {
  if (key === 'm' || key === 'M') {
    const muted = toggleMute();
    state.narration = muted ? 'The market hum fades. (M to bring it back)' : 'The market hum returns, soft plucks over the crowd.';
    return true;
  }
  if (key === 'Escape' && state.dialogue) {
    state.dialogue = null;
    return true;
  }
  return false;
}
