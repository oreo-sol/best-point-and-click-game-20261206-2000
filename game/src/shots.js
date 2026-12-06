// The ?shot= presets: start, mid, dialogue, solved. Each one stages a real state
// the game can reach by playing — same flags, same inventory, same dialogue the
// player would see — so every screenshot is an honest render of the game's own code.
import { sariDialogue } from './dialogue.js';

/** Apply a preset to a fresh state. Unknown names fall back to the start scene. */
export function stageShot(name, state) {
  state.shot = name;
  if (name === 'mid') {
    // Mid-puzzle: sugar found, tea brewed, Sari mid-conversation about the trade.
    state.flags.metSari = true;
    state.flags.sugar = true;
    state.flags.tea = true;
    state.inventory = ['cup', 'tea'];
    state.dialogue = {
      speaker: 'Ibu Sari',
      lines: [
        'You found the sugar! Now the kettle, dear \u2014 sweeten it while it steams, two spoons.',
        'Bring me the tea when it\u2019s ready. I have something of Darma\u2019s you\u2019ll want.',
      ],
      index: 0,
    };
    state.narration = 'Two spoons of palm sugar, stirred while it steams. Jasmine, sweet, exactly how Darma likes it.';
    state.raraX = 530;
    state.raraTarget = 530;
    return;
  }
  if (name === 'dialogue') {
    // The trade: Sari hands over the stall key and remembers the alley note.
    state.flags.metSari = true;
    state.flags.sugar = true;
    state.flags.tea = true;
    state.flags.key = true;
    state.inventory = ['cup', 'key'];
    state.dialogue = {
      speaker: 'Ibu Sari',
      lines: [
        'Here. The stall key, on its red thread. Darma keeps the spare with me since the flood of \u201919.',
        'If the cupboard won\u2019t open, the key is shy. Turn it twice, like he does. And Rara \u2014 check the alley. He always leaves a note.',
      ],
      index: 0,
    };
    state.narration = 'The stall key, on its red thread. The cupboard is waiting under the menu board.';
    state.raraX = 260;
    state.raraTarget = 260;
    return;
  }
  if (name === 'solved') {
    // The ending: cup found, note read, Sari's last line on screen.
    state.flags.metSari = true;
    state.flags.sugar = true;
    state.flags.tea = true;
    state.flags.key = true;
    state.flags.cupboard = true;
    state.flags.cup = true;
    state.flags.note = true;
    state.flags.scarf = true;
    state.flags.won = true;
    state.inventory = ['cup', 'key', 'scarf', 'note', 'lucky'];
    state.dialogue = {
      speaker: 'Ibu Sari',
      lines: [
        'There it is. Blue flowers, chip on the rim. He\u2019ll come home to jasmine and a warm cup.',
        'You did good tonight, Rara. A stall that remembers its people never really closes.',
      ],
      index: 0,
    };
    state.narration = 'Blue flowers, one chip on the rim. His lucky cup, safe in my hand at last.';
    state.raraX = 950;
    state.raraTarget = 950;
    return;
  }
  // start: the opening frame. Rara holds her spare cup and tonight's coin purse;
  // the sugar tin sits on the counter; Sari's first line is open so the dialogue bar is full.
  state.flags.sugar = false;
  state.inventory = ['cup', 'coins'];
  const convo = sariDialogue(state);
  convo.index = 0;
  state.dialogue = convo;
  state.flags.metSari = true;
  state.raraX = 640;
  state.raraTarget = 640;
}
