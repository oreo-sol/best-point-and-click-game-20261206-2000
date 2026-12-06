// The world: every hotspot in both scenes, what it says on hover, and what it does
// when clicked. Puzzles are solved from the story, never by combining everything
// with everything: each step has exactly one sensible verb.
import { chairLine, menuLine, sariDialogue } from './dialogue.js';
import { giveItem, hasItem, takeItem, toast } from './state.js';
import { playSound } from './audio.js';

/** One hotspot: a rectangle, a hover label, and the action it runs. */
function hotspot(id, x, y, w, h, label, act) {
  return { id, x, y, w, h, label, act };
}

/** Rara glides to the hotspot as its action runs: walking and using answer at once. */
function walkTo(state, x) {
  state.raraTarget = Math.max(180, Math.min(1120, x));
}

/** The stall scene: counter, kettle, cupboard, Sari's table, the alley door. */
export function stallHotspots(state) {
  const f = state.flags;
  const list = [];

  if (!f.sugar) {
    list.push(hotspot('sugar', 758, 418, 74, 56, 'Take the sugar tin', (s) => {
      walkTo(s, 795);
      giveItem(s, 'sugar');
      s.flags.sugar = true;
      s.narration = 'Palm sugar, dark as toffee. Two spoons, the way Darma takes it.';
      toast(s, 'Got the sugar tin!');
      playSound('take');
    }));
  } else {
    list.push(hotspot('sugarSpot', 758, 418, 74, 56, 'Look at the empty spot', (s) => {
      walkTo(s, 795);
      s.narration = 'The sugar tin stood here this morning. Somebody moved it \u2014 and put it back? No. It is in my hand now.';
      playSound('click');
    }));
  }

  list.push(hotspot('kettle', 418, 378, 92, 96, f.tea ? 'Look at the kettle' : (f.sugar ? 'Brew the sweet tea' : 'Look at the kettle'), (s) => {
    walkTo(s, 464);
    if (s.flags.tea) {
      s.narration = 'The kettle steams, patient. The tea is already brewed, sweet and waiting.';
      playSound('click');
      return;
    }
    if (hasItem(s, 'sugar')) {
      takeItem(s, 'sugar');
      giveItem(s, 'tea');
      s.flags.tea = true;
      s.narration = 'Two spoons of palm sugar, stirred while it steams. Jasmine, sweet, exactly how Darma likes it.';
      toast(s, 'Brewed the sweet tea!');
      playSound('pour');
      return;
    }
    s.narration = 'The kettle sings, but the tea would come out bitter. Darma never drinks it bitter \u2014 and neither should his ghost.';
    playSound('click');
  }));

  list.push(hotspot('sari', 118, 372, 138, 208, f.tea && !f.key ? 'Give the sweet tea to Ibu Sari' : 'Talk to Ibu Sari', (s) => {
    walkTo(s, 260);
    // Her lines first: while the tea is still in hand she tells the trade story.
    s.flags.metSari = true;
    const convo = sariDialogue(s);
    convo.index = 0;
    s.dialogue = convo;
    if (hasItem(s, 'tea') && !s.flags.key) {
      takeItem(s, 'tea');
      giveItem(s, 'key');
      s.flags.key = true;
      playSound('chime');
      toast(s, 'Got the stall key!');
    } else {
      playSound('talk');
    }
  }));

  list.push(hotspot('chair', 296, 458, 96, 122, 'Look at Darma\u2019s empty chair', (s) => {
    walkTo(s, 344);
    s.narration = chairLine(s);
    playSound('click');
  }));

  list.push(hotspot('cupboard', 998, 298, 142, 172, f.cup ? 'Look at the open cupboard' : (f.cupboard ? 'Take the lucky cup' : (f.key ? 'Unlock the cupboard' : 'Look at the locked cupboard')), (s) => {
    walkTo(s, 1069);
    if (s.flags.cup) {
      s.narration = 'The cupboard stands open, its little door swaying. The hook where the cup hung is empty no longer.';
      playSound('click');
      return;
    }
    if (!s.flags.cupboard) {
      if (!hasItem(s, 'key')) {
        s.narration = 'Locked. The little brass lock winks at me. Darma keeps the spare key with Ibu Sari \u2014 he always has.';
        playSound('locked');
        return;
      }
      s.flags.cupboard = true;
      s.narration = 'The key turns twice, like he does. Inside, on the middle shelf, blue flowers on white porcelain \u2014 his lucky cup.';
      toast(s, 'The cupboard is open!');
      playSound('unlock');
      return;
    }
    giveItem(s, 'lucky');
    s.flags.cup = true;
    s.flags.won = true;
    s.narration = 'Blue flowers, one chip on the rim. His lucky cup, safe in my hand at last.';
    toast(s, 'Found the lucky cup!');
    playSound('win');
  }));

  list.push(hotspot('menu', 828, 148, 164, 152, 'Read the menu board', (s) => {
    walkTo(s, 910);
    s.narration = menuLine(s);
    playSound('click');
  }));

  list.push(hotspot('jars', 556, 396, 128, 74, 'Look at the tea jars', (s) => {
    walkTo(s, 620);
    s.narration = 'Jasmine, ginger, lemongrass, teh tarik. Four jars, four kinds of evening. None of them is the sugar tin.';
    playSound('click');
  }));

  list.push(hotspot('alley', 1178, 248, 96, 312, 'Step into the dark alley', (s) => {
    s.scene = 'alley';
    s.narration = 'The alley behind the stall. Damp brick, one lantern, and something blue under the doormat.';
    playSound('step');
  }));

  return list;
}

/** The alley scene: doormat, note, cat, and the way back. */
export function alleyHotspots(state) {
  const f = state.flags;
  const list = [];

  if (!f.scarf) {
    list.push(hotspot('doormat', 516, 478, 188, 56, 'Lift the doormat', (s) => {
      giveItem(s, 'scarf');
      s.flags.scarf = true;
      s.narration = 'Under the mat: a blue scarf, folded neat. Darma\u2019s. He was here \u2014 and he meant to come back.';
      toast(s, 'Found Darma\u2019s scarf!');
      playSound('take');
    }));
  } else {
    list.push(hotspot('doormat', 516, 478, 188, 56, 'Look at the doormat', (s) => {
      s.narration = 'The mat lies flat again. Nothing under it now but damp brick and the smell of rain.';
      playSound('click');
    }));
  }

  if (!f.note) {
    list.push(hotspot('note', 876, 214, 74, 96, 'Read the folded note', (s) => {
      giveItem(s, 'note');
      s.flags.note = true;
      s.narration = '\u201CGone for jasmine. Back at dawn. Keep the cup warm.\u201D \u2014 Darma. He didn\u2019t vanish. He went shopping for a flower.';
      toast(s, 'Read Darma\u2019s note!');
      playSound('chime');
    }));
  } else {
    list.push(hotspot('note', 876, 214, 74, 96, 'Look at the pin', (s) => {
      s.narration = 'The pin that held his note. He writes like a man hiding a treasure, Ibu Sari says. She is right.';
      playSound('click');
    }));
  }

  list.push(hotspot('cat', 296, 458, 116, 84, 'Pet the alley cat', (s) => {
    s.narration = 'The cat permits exactly one pat, then supervises the alley again. It has seen Darma pass, twice.';
    playSound('talk');
  }));

  list.push(hotspot('lantern', 996, 112, 84, 124, 'Look at the lantern', (s) => {
    s.narration = 'One paper lantern, still lit. Somebody hung it here tonight \u2014 somebody who plans to walk back this way.';
    playSound('click');
  }));

  list.push(hotspot('back', 58, 198, 112, 362, 'Back to the stall', (s) => {
    s.scene = 'stall';
    s.narration = 'Back under the awning, where the kettle sings and the night is warm.';
    playSound('step');
  }));

  return list;
}

/** The hotspots of the scene the player is standing in right now. */
export function currentHotspots(state) {
  return state.scene === 'alley' ? alleyHotspots(state) : stallHotspots(state);
}

/** The hotspot under a point, or null. */
export function hotspotAt(state, x, y) {
  const list = currentHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
