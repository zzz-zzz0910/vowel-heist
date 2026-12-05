// shots.js — stages the three screenshot scenes by playing the real rules
// forward with a seeded dealer, so each frame is a state a real game
// reaches, and the same seed always gives the same frame.
import { vowelsOf, fillVowel, checkWord, nextWord, startGame } from './game.js';

// Fill the current word with its true vowels, check it, and move on.
function solveCurrentWord(state) {
  const answers = vowelsOf(state.words[state.index].word);
  for (const vowel of answers) fillVowel(state, vowel);
  checkWord(state);
  nextWord(state);
}

// Fill every slot with a vowel that is wrong for that slot, then check:
// one strike, and the wrong slots clear.
function failCurrentWord(state) {
  const answers = vowelsOf(state.words[state.index].word);
  for (let i = 0; i < answers.length; i += 1) {
    fillVowel(state, answers[i] === 'A' ? 'E' : 'A');
  }
  checkWord(state);
}

// Set `state` to the named scene and return the screen to show.
export function stageShot(state, name) {
  if (name === 'play') {
    startGame(state);
    solveCurrentWord(state);
    solveCurrentWord(state);
    // Third word, two vowels already in — a round in progress.
    const answers = vowelsOf(state.words[state.index].word);
    fillVowel(state, answers[0]);
    if (answers.length > 1) fillVowel(state, answers[1]);
    state.timeLeft = 107;
    state.message = 'Nice — those vowels fit! Keep going.';
    state.messageKind = 'good';
    return 'play';
  }
  if (name === 'end') {
    startGame(state);
    for (let i = 0; i < 4; i += 1) solveCurrentWord(state);
    for (let i = 0; i < 3; i += 1) failCurrentWord(state);
    state.timeLeft = 41;
    return 'over';
  }
  return 'title';
}
