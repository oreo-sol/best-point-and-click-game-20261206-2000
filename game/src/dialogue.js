// Ibu Sari's dialogue. She remembers everything: every line she speaks depends on
// what the player has already done, so re-reading her after each puzzle step says
// something new. Rara's own narration lives in world.js, not here.
import { hasItem } from './state.js';

/**
 * The conversation for talking to Ibu Sari right now.
 * Returns { speaker, lines } — lines are spoken in order, one click each.
 * Side effects (the tea trade) happen in world.js when the talk action runs, so
 * the lines below can describe what just happened.
 */
export function sariDialogue(state) {
  const f = state.flags;
  const speaker = 'Ibu Sari';

  // She has the key in hand and the tea is gone: the trade just happened.
  if (f.tea && !f.key) {
    return {
      speaker,
      lines: [
        'Ahh \u2014 jasmine, and sweet, two spoons, just how he takes it. You remembered.',
        'Here. The stall key, on its red thread. Darma keeps the spare with me since the flood of \u201919.',
        'If the cupboard won\u2019t open, the key is shy. Turn it twice, like he does. And Rara \u2014 check the alley. He always leaves a note.',
      ],
    };
  }

  // She holds the key now; the cup is still missing.
  if (f.key && !f.cup) {
    if (f.note) {
      return {
        speaker,
        lines: [
          'Jasmine, he says? That old fool walks three markets for one flower.',
          'Open the cupboard, child. His cup is in there, blue flowers, chip on the rim. Put it back on its hook.',
        ],
      };
    }
    return {
      speaker,
      lines: [
        'You have the key now. The cupboard, under the menu board \u2014 turn it twice.',
        'And if you find a note in the alley, bring it to me. Darma writes like a man hiding a treasure.',
      ],
    };
  }

  // The cup is home. She remembers the whole evening.
  if (f.cup) {
    if (f.note) {
      return {
        speaker,
        lines: [
          'There it is. Blue flowers, chip on the rim. He\u2019ll come home to jasmine and a warm cup.',
          'You did good tonight, Rara. A stall that remembers its people never really closes.',
        ],
      };
    }
    return {
      speaker,
      lines: [
        'There it is. Blue flowers, chip on the rim.',
        'You did good tonight, Rara. A stall that remembers its people never really closes.',
      ],
    };
  }

  // First meeting, or still hunting the sugar.
  if (!f.metSari) {
    return {
      speaker,
      lines: [
        'Rara, child. Darma came at dusk, ordered his usual, then \u2014 poof. Vanished mid-sentence.',
        'His lucky cup is gone too. He never leaves without that cup. Something is off tonight.',
        'Start with the sugar tin, dear. His tea was bitter without it, and a bitter man leaves early.',
      ],
    };
  }
  if (f.sugar && !f.tea) {
    return {
      speaker,
      lines: [
        'You found the sugar! Now the kettle, dear \u2014 sweeten it while it steams, two spoons.',
        'Bring me the tea when it\u2019s ready. I have something of Darma\u2019s you\u2019ll want.',
      ],
    };
  }
  return {
    speaker,
    lines: [
      'The sugar tin, dear \u2014 it was on the counter this morning. Check near the jars.',
      'Darma takes two spoons. A man who takes his tea bitter is a man already halfway out the door.',
    ],
  };
}

/** The one-liner Rara says to herself when the player clicks Pak Darma's empty chair. */
export function chairLine(state) {
  if (state.flags.cup) return 'His chair, waiting. He\u2019ll sit in it again at dawn.';
  if (state.flags.note) return 'His chair, empty. But now I know where he went \u2014 jasmine, at dawn.';
  return 'His chair, still warm. He left mid-sip, mid-sentence. People don\u2019t do that.';
}

/** What the menu board says; it changes once Rara knows the night's real special. */
export function menuLine(state) {
  if (state.flags.cup) return 'Tonight\u2019s special: one lucky cup, found. Jasmine tea, two sugars, on the house.';
  return 'Jasmine tea \u00b7 Ginger tea \u00b7 Teh tarik \u2014 tonight: Darma\u2019s usual, two sugars.';
}

export { hasItem };
