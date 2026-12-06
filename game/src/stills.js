// stills.js — stages the screenshot scenes by playing the real rules
// forward with a seeded dealer, so each frame is a state a real game
// reaches, and the same seed always gives the same frame.
//
// v7 takes its frames at seed 14: the cover word is PANCAKE — a flat
// cake, best with syrup — the most instantly readable word the dealer
// offers, and the first word is BERLIN, a friendly two-vowel
// warm-up.
import {
  beginJob, placeVowel, judgeWord, advance, vowelsOf, currentWord, VOWELS,
} from './heist.js';

// Crack the current word perfectly: fill every vowel right, then judge.
function crackPerfect(state) {
  const answers = vowelsOf(currentWord(state).word);
  for (const vowel of answers) placeVowel(state, vowel);
  judgeWord(state);
}

// A wrong first try on the current word that still gets one slot
// right: slot 0 takes its true vowel, every other slot takes a wrong
// one. The verdict then shows green locks and red misses side by side
// — the feedback a still frame needs.
function stumbleOnce(state) {
  const answers = vowelsOf(currentWord(state).word);
  for (let i = 0; i < answers.length; i += 1) {
    if (i === 0) placeVowel(state, answers[0]);
    else {
      const wrong = VOWELS.find((v) => v !== answers[i]);
      placeVowel(state, wrong);
    }
  }
  judgeWord(state);
}

// The cover: seven words cracked clean (one of them a perfect heist),
// the ladder at 2,150 of 4,200 with MASTER BURGLAR 650 away, then the
// eighth word — a vault word — stumbled once: one strike gone, one
// slot locked green, the misses marked red, one true vowel typed
// back in. At seed 14 that eighth word is PANCAKE, and the verdict
// reads on its three slots: one green A, one A fixed, one still
// missed.
function stagePlay(state) {
  beginJob(state);
  for (let i = 0; i < 7; i += 1) {
    crackPerfect(state);
    advance(state);
  }
  stumbleOnce(state);
  const answers = vowelsOf(currentWord(state).word);
  // One true vowel back into the first empty slot — the other miss
  // stays empty and red, so the cover shows the verdict: one green
  // lock, one vowel fixed, one still missed.
  let filled = 0;
  for (let i = 0; i < answers.length && filled < 1; i += 1) {
    if (state.filled[i] === '') {
      placeVowel(state, answers[i]);
      filled += 1;
    }
  }
  // The clock reads like a job well under way, not a fresh one.
  state.secondsLeft = 87;
}

// The end screen: a perfect job, every word cracked clean, three
// perfect heists, the ladder topped and the legend bonus paid.
function stageEnd(state) {
  beginJob(state);
  for (let i = 0; i < 12; i += 1) {
    crackPerfect(state);
    if (i < 11) advance(state);
  }
  advance(state);
}

export function stageScene(state, shot) {
  if (shot === 'play') stagePlay(state);
  else if (shot === 'end') stageEnd(state);
  // 'howto' stays on the title screen: the rules are the shot.
}
