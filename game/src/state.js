// The game's state: one plain object, created fresh by newState(), mutated only by
// world.js actions. Nothing here draws or listens; it only holds what happened.
import { ITEMS } from './config.js';

/** A fresh game: Rara behind her counter at dusk, one empty cup, one missing regular. */
export function newState() {
  return {
    scene: 'stall',
    time: 0,
    flags: {
      metSari: false,
      sugar: false,
      tea: false,
      key: false,
      cupboard: false,
      cup: false,
      note: false,
      scarf: false,
      won: false,
    },
    inventory: ['cup', 'coins'],
    selected: null,
    dialogue: null, // { speaker, lines, index } while a conversation is open
    narration: 'Dusk at the night market. Pak Darma never misses his tea \u2014 and tonight his cup is gone.',
    toast: null,
    toastUntil: 0,
    raraX: 640,
    raraTarget: 640,
    raraBusyUntil: 0,
    hover: null,
    shot: null,
  };
}

/** True when the named item is in the inventory strip. */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Add an item once; returns true when it was new. */
export function giveItem(state, id) {
  if (hasItem(state, id)) return false;
  state.inventory.push(id);
  return true;
}

/** Remove an item; returns true when it was there. */
export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at === -1) return false;
  state.inventory.splice(at, 1);
  if (state.selected === id) state.selected = null;
  return true;
}

/** A short floating note above the inventory strip ("Got the sugar tin!"). */
export function toast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 2600;
}

/** Which ending the player earned: the note changes what Rara knows at the end. */
export function endingText(state) {
  if (state.flags.note) {
    return 'Rara sets the lucky cup back on its hook, jasmine already on the way. Pak Darma will be home at dawn \u2014 and his tea will be waiting, sweet, exactly as he likes it.';
  }
  return 'Rara sets the lucky cup back on its hook. Somewhere out there Pak Darma is walking home \u2014 and his tea will be waiting, sweet, exactly as he likes it.';
}

/** The win banner shown once the cup is found. */
export function winTitle(state) {
  return state.flags.note ? 'The Last Cup \u2014 found, and the mystery solved!' : 'The Last Cup \u2014 found!';
}

export { ITEMS };
