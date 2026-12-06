// heist.js — the rules of Vowel Heist: The Grand Vault. No DOM here:
// this module owns the state, the word flow, the scoring, the strikes
// and the clock, so the board only shows what it says and forwards
// what the player does.
//
// The job: 12 words, 3 strikes, 2 minutes 30 seconds. The Burglar
// stole every vowel; the player rebuilds each word from its consonant
// skeleton and a clue. Five things make it a heist, not a quiz:
//   - HEAT: a streak builds a multiplier — x1, then x2, then x3 — so
//     a hot run pays far more than a cold one, and one wrong word
//     cools it right off.
//   - VAULT WORDS: the last word of each band (words 4, 8 and 12) is
//     a vault word, worth double, with hints costing double too.
//   - CLEAN GETAWAY: crack a word with no wrong vowel and no hint and
//     it pays a +50 bonus on top.
//   - PERFECT HEIST: crack a vault word clean and the bonus is +150
//     instead — the pangram moment, rare and worth celebrating.
//   - THE LADDER: five named ranks from PICKPOCKET to LEGEND OF THE
//     VAULT. Climb to MASTER BURGLAR (2,800 loot) and the vault pays
//     a +200 legend bonus on the spot.
//
// Wordle's lesson is built into the tiles: after a wrong check, the
// vowels you got right stay put and lock green, and the ones you
// missed are marked red — the verdict stays visible, so the feedback
// reads in a still frame as well as in motion.
//
// v7 adds the warm-up: the first word never costs a strike. A
// first-time player learns the ropes on word one — a wrong guess
// there shows the verdict (green locks, red misses) and costs
// nothing, so nobody loses the job before they understand it.
import { dealHand, sample } from './dealer.js';
import { LEGEND_AT, LEGEND_BONUS, gradeOf, rankOf } from './ranks.js';

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const WORDS_PER_JOB = 12;
export const JOB_SECONDS = 150;
export const START_STRIKES = 3;
export const BASE_POINTS = 100;
export const HINT_PRICE = 25;
export const HINTS_PER_WORD = 2;
export const CLEAN_BONUS = 50;
export const PERFECT_BONUS = 150;
export const VAULT_EVERY = 4;

export function isVowel(ch) {
  return VOWELS.includes(ch);
}

// The vowels of a word, in the order they appear: the answer the
// player must rebuild, slot by slot.
export function vowelsOf(word) {
  return [...word].filter(isVowel);
}

// The tile model for a word: consonants are shown, vowels are empty
// slots the player fills. A slot knows its position and its correct
// letter.
export function tilesOf(word) {
  const tiles = [];
  let slot = 0;
  for (const ch of word) {
    if (isVowel(ch)) tiles.push({ kind: 'slot', slot: slot++, answer: ch });
    else tiles.push({ kind: 'letter', ch });
  }
  return tiles;
}

// The heat multiplier from a streak: cold, warm, then blazing.
export function heatOf(run) {
  if (run >= 4) return 3;
  if (run >= 2) return 2;
  return 1;
}

// What the word at index i pays if cracked now, before the clean
// bonus: base points times the current heat, doubled on a vault word.
export function pointsFor(state, i) {
  let points = BASE_POINTS * heatOf(state.run);
  if (isVaultWord(i)) points *= 2;
  return points;
}

// The difficulty band of the word at index i: the job ramps up.
export function bandOf(i) {
  if (i >= 8) return 'Mastermind';
  if (i >= 4) return 'Rooftop';
  return 'Street';
}

// A vault word is the last word of each band: 4, 8 and 12.
export function isVaultWord(i) {
  return (i + 1) % VAULT_EVERY === 0;
}

// The first word is a warm-up: a wrong guess there never costs a
// strike, so a first-time player learns the ropes for free.
export function isWarmup(i) {
  return i === 0;
}

export function createJob(wordList, roll) {
  return {
    wordList,
    roll,
    phase: 'title', // 'title' | 'play' | 'over'
    hand: [],
    at: 0,
    loot: 0,
    run: 0,
    bestRun: 0,
    bestHeat: 1,
    strikes: START_STRIKES,
    secondsLeft: JOB_SECONDS,
    picked: -1, // the slot the player clicked, or -1 for "next empty"
    filled: [], // filled[slot] is the vowel typed there, or ''
    marks: [], // marks[slot] is 'good' | 'miss' | '' — the verdict, kept
    hintsSpent: 0,
    cracked: false, // the current word is restored and waits for "next"
    wordClean: true, // no wrong vowel and no hint on this word yet
    note: '',
    noteKind: 'info', // 'info' | 'good' | 'bad' | 'warn' | 'gold'
    tally: { restored: 0, wrong: 0, hints: 0, clean: 0, vaults: 0, perfect: 0 },
    ending: '', // 'strikes' | 'time' | 'done'
    legendHit: false, // MASTER BURGLAR reached, bonus paid
    legendPaid: 0, // the legend bonus paid, 0 or LEGEND_BONUS
    heatUp: false, // the heat just rose — show the banner once
    perfectHit: false, // a perfect heist just happened — gold banner once
    lastFilled: -1, // the slot the last typed vowel landed in — it pops
    shake: false, // a wrong word just shook the tiles — show it once
    justCracked: false, // the word just cracked — ripple the tiles once
    lootBag: [], // { word, points, vault } of every cracked word
    outcomes: [], // per word: 'perfect' | 'clean' | 'helped' | 'missed'
    breakdown: { words: 0, clean: 0, perfect: 0, legend: 0 },
    shareText: '',
  };
}

export function currentWord(state) {
  return state.hand[state.at];
}

export function beginJob(state) {
  state.hand = dealHand(state.wordList, WORDS_PER_JOB, state.roll);
  state.at = 0;
  state.loot = 0;
  state.run = 0;
  state.bestRun = 0;
  state.bestHeat = 1;
  state.strikes = START_STRIKES;
  state.secondsLeft = JOB_SECONDS;
  state.phase = 'play';
  state.tally = { restored: 0, wrong: 0, hints: 0, clean: 0, vaults: 0, perfect: 0 };
  state.ending = '';
  state.legendHit = false;
  state.legendPaid = 0;
  state.heatUp = false;
  state.perfectHit = false;
  state.lastFilled = -1;
  state.shake = false;
  state.justCracked = false;
  state.lootBag = [];
  state.outcomes = state.hand.map(() => 'missed');
  state.breakdown = { words: 0, clean: 0, perfect: 0, legend: 0 };
  state.shareText = '';
  layWord(state);
  state.note = 'Warm-up word — a wrong guess costs nothing. Type A E I O U.';
  state.noteKind = 'info';
}

function layWord(state) {
  const word = currentWord(state).word;
  state.filled = vowelsOf(word).map(() => '');
  state.marks = vowelsOf(word).map(() => '');
  state.picked = -1;
  state.hintsSpent = 0;
  state.cracked = false;
  state.wordClean = true;
  state.heatUp = false;
  state.perfectHit = false;
  state.lastFilled = -1;
  state.shake = false;
  state.justCracked = false;
}

// A slot locked green by a right vowel: it stays put, cannot be
// picked, erased or cleared — the one thing a wrong check never takes
// back.
function isLocked(state, i) {
  return state.marks[i] === 'good';
}

// Type a vowel into the picked slot, or the next empty one. Typing
// when every slot is already full used to do nothing at all — the
// player could not tell whether the game had heard them. Now it
// answers: all slots filled, press Enter to check.
export function placeVowel(state, vowel) {
  if (state.phase !== 'play' || state.cracked) return false;
  let target = state.picked;
  if (target < 0 || state.filled[target] !== '' || isLocked(state, target)) {
    target = state.filled.findIndex((v, i) => v === '' && !isLocked(state, i));
  }
  if (target < 0) {
    state.note = 'All slots filled — press Enter to check!';
    state.noteKind = 'warn';
    return false;
  }
  state.filled[target] = vowel;
  // Retrying a slot clears its old red mark — the verdict follows the
  // latest try, not the first one.
  state.marks[target] = '';
  state.picked = -1;
  state.lastFilled = target;
  return true;
}

// Click a slot to fill that one first; click it again to release it.
// Locked slots cannot be picked.
export function chooseSlot(state, i) {
  if (state.phase !== 'play' || state.cracked) return;
  if (isLocked(state, i)) return;
  state.picked = state.picked === i ? -1 : i;
}

// Empty every unlocked slot of the current word.
export function clearWord(state) {
  if (state.phase !== 'play' || state.cracked) return;
  for (let i = 0; i < state.filled.length; i += 1) {
    if (!isLocked(state, i)) {
      state.filled[i] = '';
      state.marks[i] = '';
    }
  }
  state.picked = -1;
  state.lastFilled = -1;
}

// Erase the picked slot, or the last filled unlocked one.
export function eraseSlot(state) {
  if (state.phase !== 'play' || state.cracked) return;
  let target = state.picked;
  if (target < 0 || isLocked(state, target)) {
    target = -1;
    for (let i = state.filled.length - 1; i >= 0; i -= 1) {
      if (state.filled[i] !== '' && !isLocked(state, i)) { target = i; break; }
    }
  }
  if (target >= 0) {
    state.filled[target] = '';
    state.marks[target] = '';
    state.picked = -1;
    state.lastFilled = -1;
  }
}

// Judge the filled vowels against the word. Right: points with the
// heat multiplier (doubled on a vault word) plus a clean-getaway bonus
// — or a perfect-heist bonus on a clean vault word — and the word
// waits cracked until the player moves on. Wrong: one strike (except
// on the warm-up word, where it costs nothing), the streak and the
// heat cool off, the right vowels lock green and stay, and only the
// wrong slots clear, marked red so the verdict stays visible.
export function judgeWord(state) {
  if (state.phase !== 'play' || state.cracked) return;
  const word = currentWord(state).word;
  const answers = vowelsOf(word);
  if (state.filled.some((v) => v === '')) {
    state.note = 'Fill every vowel slot first!';
    state.noteKind = 'warn';
    return;
  }
  const correct = state.filled.map((v, i) => v === answers[i]);
  const nCorrect = correct.filter(Boolean).length;
  if (nCorrect === answers.length) {
    const heat = heatOf(state.run);
    const vault = isVaultWord(state.at);
    const clean = state.wordClean;
    const perfect = vault && clean;
    let points = BASE_POINTS * heat;
    if (vault) points *= 2;
    if (perfect) points += PERFECT_BONUS;
    else if (clean) points += CLEAN_BONUS;
    state.loot += points;
    state.breakdown.words += BASE_POINTS * heat * (vault ? 2 : 1);
    if (perfect) state.breakdown.perfect += PERFECT_BONUS;
    else if (clean) state.breakdown.clean += CLEAN_BONUS;
    state.run += 1;
    state.bestRun = Math.max(state.bestRun, state.run);
    const newHeat = heatOf(state.run);
    state.heatUp = newHeat > heat;
    state.bestHeat = Math.max(state.bestHeat, newHeat);
    state.tally.restored += 1;
    if (clean) state.tally.clean += 1;
    if (vault) state.tally.vaults += 1;
    if (perfect) state.tally.perfect += 1;
    state.cracked = true;
    state.justCracked = true;
    state.lastFilled = -1;
    state.perfectHit = perfect;
    state.outcomes[state.at] = perfect ? 'perfect' : clean ? 'clean' : 'helped';
    state.lootBag.push({ word, points, vault });
    const parts = [`Cracked! +${points}`];
    if (vault) parts.push('vault x2');
    if (heat > 1) parts.push(`heat x${heat}`);
    if (perfect) parts.push(`PERFECT HEIST +${PERFECT_BONUS}`);
    else if (clean) parts.push(`clean getaway +${CLEAN_BONUS}`);
    // The ladder: climb to MASTER BURGLAR and the vault pays a bonus.
    if (!state.legendHit && state.loot >= LEGEND_AT) {
      state.legendHit = true;
      state.legendPaid = LEGEND_BONUS;
      state.loot += LEGEND_BONUS;
      state.breakdown.legend += LEGEND_BONUS;
      parts.push(`LEGEND BONUS +${LEGEND_BONUS}`);
    }
    state.note = parts.join(' · ');
    state.noteKind = perfect ? 'gold' : 'good';
  } else {
    const warmup = isWarmup(state.at);
    if (!warmup) state.strikes -= 1;
    state.run = 0;
    state.tally.wrong += 1;
    state.wordClean = false;
    state.shake = true;
    state.lastFilled = -1;
    for (let i = 0; i < state.filled.length; i += 1) {
      if (correct[i]) state.marks[i] = 'good';
      else {
        state.marks[i] = 'miss';
        state.filled[i] = '';
      }
    }
    state.note = warmup
      ? `${nCorrect} of ${answers.length} vowels right — warm-up, no strike lost. Green ones locked, red ones missed — try again.`
      : `${nCorrect} of ${answers.length} vowels right — green ones locked, red ones missed. ${state.strikes} ${state.strikes === 1 ? 'strike' : 'strikes'} left.`;
    state.noteKind = 'bad';
    if (state.strikes <= 0) finish(state, 'strikes');
  }
}

// Move on after a cracked word: the next word, or the end of the job.
export function advance(state) {
  if (state.phase !== 'play' || !state.cracked) return;
  if (state.at + 1 >= state.hand.length) {
    finish(state, 'done');
    return;
  }
  state.at += 1;
  layWord(state);
  state.note = isVaultWord(state.at)
    ? 'Vault word! Double points — and hints cost double.'
    : state.at === 1
      ? 'Warm-up over — from here a wrong word costs a strike. Restore the vowels!'
      : 'Restore the vowels! Type A E I O U.';
  state.noteKind = 'info';
}

// Reveal one random empty slot's vowel. Costs points, at most two per
// word; on a vault word the price doubles. A hinted vowel locks green,
// like one the player got right.
export function spendHint(state) {
  if (state.phase !== 'play' || state.cracked) return false;
  if (state.hintsSpent >= HINTS_PER_WORD) {
    state.note = 'No more hints for this word.';
    state.noteKind = 'warn';
    return false;
  }
  const word = currentWord(state).word;
  const answers = vowelsOf(word);
  const empty = [];
  for (let i = 0; i < state.filled.length; i += 1) {
    if (state.filled[i] === '') empty.push(i);
  }
  if (empty.length === 0) return false;
  const price = isVaultWord(state.at) ? HINT_PRICE * 2 : HINT_PRICE;
  const pick = sample(empty, state.roll);
  state.filled[pick] = answers[pick];
  state.marks[pick] = 'good';
  state.loot = Math.max(0, state.loot - price);
  state.hintsSpent += 1;
  state.tally.hints += 1;
  state.wordClean = false;
  state.lastFilled = -1;
  state.note = `Hint: slot ${pick + 1} is ${answers[pick]}. (−${price} pts)`;
  state.noteKind = 'info';
  return true;
}

// One second of the countdown. At zero the job ends.
export function tickDown(state) {
  if (state.phase !== 'play') return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    finish(state, 'time');
  }
}

function finish(state, reason) {
  state.phase = 'over';
  state.ending = reason;
  state.shareText = buildShareText(state);
}

// The share card as plain text, Wordle-style: one line per row of the
// run, readable without the pictures.
function buildShareText(state) {
  const grade = gradeOf(state.tally.restored, WORDS_PER_JOB);
  const rank = rankOf(state.loot).name;
  const mark = { perfect: '◆', clean: '●', helped: '▲', missed: '✕' };
  const rows = state.outcomes.map((o) => mark[o] || '✕');
  const grouped = [rows.slice(0, 4).join(''), rows.slice(4, 8).join(''), rows.slice(8, 12).join('')].join(' ');
  return [
    'VOWEL HEIST — THE GRAND VAULT',
    'Steal the vowels back.',
    `Grade ${grade} · ${rank} · ${state.loot} loot`,
    grouped,
    `${state.tally.restored}/12 words · best streak ${state.bestRun} · ${state.tally.perfect} perfect heist${state.tally.perfect === 1 ? '' : 's'}`,
  ].join('\n');
}

export function accuracy(state) {
  const total = state.tally.restored + state.tally.wrong;
  return total === 0 ? 100 : Math.round((100 * state.tally.restored) / total);
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
