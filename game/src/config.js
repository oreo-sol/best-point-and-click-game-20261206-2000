// Shared constants for Warung Senja: canvas size, palette, item catalogue and tuning.
// Nothing here knows about scenes or puzzles; it only names the pieces the other files use.
export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  duskTop: '#2b1b4d',
  duskMid: '#7a3b5e',
  duskLow: '#e0784a',
  skyAlley: '#131a33',
  awningRed: '#b83a3a',
  awningCream: '#f2e3c6',
  woodDark: '#5a3a26',
  wood: '#8a5a33',
  woodLight: '#b98a52',
  counter: '#6b4423',
  brass: '#d9a441',
  teal: '#2e7f7a',
  raraRed: '#c0392b',
  sariPurple: '#6d4c93',
  lantern: '#ffb347',
  ink: '#241a12',
  paper: '#f7ead0',
};

// Every thing the player can carry. The icon is drawn by render.js from this key.
export const ITEMS = {
  cup: { name: 'Empty cup', blurb: 'Rara\u2019s spare cup, still warm from the rinse.' },
  coins: { name: 'Coin purse', blurb: 'Tonight\u2019s takings so far: enough for jasmine, not for a new kettle.' },
  sugar: { name: 'Sugar tin', blurb: 'Palm sugar, dark as toffee. Pak Darma takes two spoons.' },
  tea: { name: 'Sweet tea', blurb: 'Jasmine tea, sweetened just how Pak Darma likes it.' },
  key: { name: 'Stall key', blurb: 'Brass, on a red thread. Opens the little cupboard.' },
  lucky: { name: 'Lucky cup', blurb: 'Pak Darma\u2019s cup, blue flowers, one chip on the rim.' },
  scarf: { name: 'Blue scarf', blurb: 'Pak Darma\u2019s scarf. It smells of jasmine and rain.' },
  note: { name: 'Folded note', blurb: '\u201CGone for jasmine. Back at dawn. Keep the cup warm.\u201D' },
};

// The four puzzle steps, in story order. The objectives panel checks them off live.
export const OBJECTIVES = [
  { id: 'sugar', label: 'Find the missing sugar tin', done: (f) => f.sugar },
  { id: 'tea', label: 'Brew Pak Darma\u2019s sweet tea', done: (f) => f.tea },
  { id: 'key', label: 'Trade the tea for the stall key', done: (f) => f.key },
  { id: 'cup', label: 'Unlock the cupboard, find the cup', done: (f) => f.cup },
];

export const WALK_SPEED = 420; // px per second along the counter
export const STEAM_PARTICLES = 14;
