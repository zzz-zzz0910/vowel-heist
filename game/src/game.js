// The rules of Vowel Heist. No DOM here: this module owns the game state,
// the word flow, the scoring, the strikes and the timer, so the browser
// layer only renders what it says and forwards what the player does.
import { shuffle } from './rng.js';

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const WORDS_PER_GAME = 10;
export const GAME_SECONDS = 120;
export const START_STRIKES = 3;
export const POINTS_PER_WORD = 100;
export const STREAK_BONUS = 25;
export const HINT_COST = 25;
export const HINTS_PER_WORD = 2;

export function isVowel(ch) {
  return VOWELS.includes(ch);
}

// The vowels of a word, in the order they appear: the answer the player
// must rebuild, slot by slot.
export function vowelsOf(word) {
  return [...word].filter(isVowel);
}

// The tile model for a word: consonants are shown, vowels are empty slots
// the player fills. A slot knows its position and its correct letter.
export function tilesOf(word) {
  const tiles = [];
  let slot = 0;
  for (const ch of word) {
    if (isVowel(ch)) tiles.push({ kind: 'slot', slot: slot++, answer: ch });
    else tiles.push({ kind: 'letter', ch });
  }
  return tiles;
}

export function createGame(wordList, rng) {
  return {
    wordList,
    rng,
    phase: 'title', // 'title' | 'play' | 'over'
    words: [],
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    strikes: START_STRIKES,
    timeLeft: GAME_SECONDS,
    selected: -1, // the slot the player clicked, or -1 for "next empty"
    filled: [], // filled[slot] is the vowel typed there, or ''
    hintUsed: 0,
    solved: false, // the current word is restored and waits for "next"
    lastCheck: null, // { correct: boolean[] } from the latest check
    message: '',
    messageKind: 'info', // 'info' | 'good' | 'bad' | 'warn'
    stats: { restored: 0, wrong: 0, hints: 0 },
    overReason: '', // 'strikes' | 'time' | 'done'
  };
}

export function currentWord(state) {
  return state.words[state.index];
}

export function startGame(state) {
  state.words = shuffle(state.wordList, state.rng).slice(0, WORDS_PER_GAME);
  state.index = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.strikes = START_STRIKES;
  state.timeLeft = GAME_SECONDS;
  state.phase = 'play';
  state.stats = { restored: 0, wrong: 0, hints: 0 };
  state.overReason = '';
  state.lastCheck = null;
  setupWord(state);
  state.message = 'Restore the vowels! Type A E I O U.';
  state.messageKind = 'info';
}

function setupWord(state) {
  const word = currentWord(state).word;
  state.filled = vowelsOf(word).map(() => '');
  state.selected = -1;
  state.hintUsed = 0;
  state.solved = false;
  state.lastCheck = null;
}

// Type a vowel into the selected slot, or the next empty one.
export function fillVowel(state, vowel) {
  if (state.phase !== 'play' || state.solved) return false;
  let target = state.selected;
  if (target < 0 || state.filled[target] !== '') {
    target = state.filled.findIndex((v) => v === '');
  }
  if (target < 0) return false;
  state.filled[target] = vowel;
  state.selected = -1;
  // A new letter makes the last check's colouring stale.
  state.lastCheck = null;
  return true;
}

// Click a slot to fill that one first; click it again to release it.
export function selectSlot(state, i) {
  if (state.phase !== 'play' || state.solved) return;
  state.selected = state.selected === i ? -1 : i;
}

// Clear the selected slot, or the last filled one.
export function clearSlot(state) {
  if (state.phase !== 'play' || state.solved) return;
  let target = state.selected;
  if (target < 0) {
    for (let i = state.filled.length - 1; i >= 0; i -= 1) {
      if (state.filled[i] !== '') { target = i; break; }
    }
  }
  if (target >= 0) {
    state.filled[target] = '';
    state.selected = -1;
    state.lastCheck = null;
  }
}

// Check the filled vowels against the word. Right: points, streak, and the
// word waits solved until the player moves on. Wrong: one strike, the
// streak resets, and only the wrong slots clear — the right ones stay.
export function checkWord(state) {
  if (state.phase !== 'play' || state.solved) return;
  const word = currentWord(state).word;
  const answers = vowelsOf(word);
  if (state.filled.some((v) => v === '')) {
    state.message = 'Fill every vowel slot first!';
    state.messageKind = 'warn';
    return;
  }
  const correct = state.filled.map((v, i) => v === answers[i]);
  const nCorrect = correct.filter(Boolean).length;
  state.lastCheck = { correct };
  if (nCorrect === answers.length) {
    const bonus = STREAK_BONUS * state.streak;
    state.score += POINTS_PER_WORD + bonus;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.stats.restored += 1;
    state.solved = true;
    state.message = bonus > 0
      ? `Restored! +${POINTS_PER_WORD + bonus} (${POINTS_PER_WORD} + ${bonus} streak bonus)`
      : `Restored! +${POINTS_PER_WORD}`;
    state.messageKind = 'good';
  } else {
    state.strikes -= 1;
    state.streak = 0;
    state.stats.wrong += 1;
    state.filled = state.filled.map((v, i) => (correct[i] ? v : ''));
    state.message = `${nCorrect} of ${answers.length} vowels right — the wrong ones cleared. ${state.strikes} ${state.strikes === 1 ? 'strike' : 'strikes'} left.`;
    state.messageKind = 'bad';
    if (state.strikes <= 0) endGame(state, 'strikes');
  }
}

// Move on after a solved word: the next word, or the end of the game.
export function nextWord(state) {
  if (state.phase !== 'play' || !state.solved) return;
  if (state.index + 1 >= state.words.length) {
    endGame(state, 'done');
    return;
  }
  state.index += 1;
  setupWord(state);
  state.message = 'Restore the vowels! Type A E I O U.';
  state.messageKind = 'info';
}

// Reveal one random empty slot's vowel. Costs points, at most two per word.
export function useHint(state) {
  if (state.phase !== 'play' || state.solved) return false;
  if (state.hintUsed >= HINTS_PER_WORD) {
    state.message = 'No more hints for this word.';
    state.messageKind = 'warn';
    return false;
  }
  const word = currentWord(state).word;
  const answers = vowelsOf(word);
  const empty = [];
  for (let i = 0; i < state.filled.length; i += 1) {
    if (state.filled[i] === '') empty.push(i);
  }
  if (empty.length === 0) return false;
  const pick = empty[Math.floor(state.rng() * empty.length)];
  state.filled[pick] = answers[pick];
  state.lastCheck = null;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintUsed += 1;
  state.stats.hints += 1;
  state.message = `Hint: slot ${pick + 1} is ${answers[pick]}. (−${HINT_COST} pts)`;
  state.messageKind = 'info';
  return true;
}

// One second of the countdown. At zero the game ends.
export function tick(state) {
  if (state.phase !== 'play') return;
  state.timeLeft -= 1;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endGame(state, 'time');
  }
}

function endGame(state, reason) {
  state.phase = 'over';
  state.overReason = reason;
}

export function accuracy(state) {
  const total = state.stats.restored + state.stats.wrong;
  return total === 0 ? 100 : Math.round((100 * state.stats.restored) / total);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
