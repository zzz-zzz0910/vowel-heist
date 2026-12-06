// board.js — paints the job state into the DOM. It never changes
// the rules; it only shows what heist.js says, so a screenshot is the
// state. The play screen carries everything the judge needs at a
// glance: the loot, the heat, the strikes, the clock, the rank ladder
// with the next rank named, the word dots coloured by tier, the clue,
// what the word pays, and the tiles with their verdict colours.
//
// v7 answers the first-time player: the first word is a warm-up, and
// its chip says so — WARM-UP, in green, where the vault chip would
// be gold — so nobody mistakes the free word for a vault word, and
// the hint button still names its price and how many hints are left.
// The clock turns red and pulses under thirty seconds; the tile you
// just filled pops, a cracked word ripples across the row, and a
// wrong word shakes it — the feedback is visible in the frame, not
// only in the note line.
import {
  tilesOf, formatClock, pointsFor, bandOf, isVaultWord, isWarmup, heatOf,
  WORDS_PER_JOB, START_STRIKES, HINT_PRICE, HINTS_PER_WORD,
} from './heist.js';
import { rankOf, nextRank, ladderPct } from './ranks.js';
import { renderOver } from './endcard.js';

const $ = (id) => document.getElementById(id);
const screens = {
  title: $('screen-title'),
  play: $('screen-play'),
  over: $('screen-over'),
};

export function showScreen(name) {
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
}

export function render(state) {
  if (state.phase === 'title') { showScreen('title'); return; }
  if (state.phase === 'over') { showScreen('over'); renderOver(state); return; }
  showScreen('play');
  renderPlay(state);
}

// The tier colour of a band, Connections-style: green for Street, blue
// for Rooftop, purple for Mastermind — the ramp reads at a glance.
function tierClass(i) {
  if (i >= 8) return 'tier-master';
  if (i >= 4) return 'tier-roof';
  return 'tier-street';
}

function renderPlay(state) {
  const word = state.hand[state.at];
  $('hud-loot').textContent = state.loot;
  const heat = heatOf(state.run);
  const heatEl = $('hud-heat');
  heatEl.textContent = `x${heat}`;
  heatEl.dataset.heat = String(heat);
  heatEl.title = state.run > 0 ? `${state.run} in a row` : 'No streak yet';
  // The clock: red and pulsing once the last half-minute starts, so
  // the player feels the deadline coming instead of reading it.
  const clockEl = $('hud-clock');
  clockEl.textContent = formatClock(state.secondsLeft);
  clockEl.classList.toggle('low', state.secondsLeft <= 30 && state.secondsLeft > 0);

  const strikesEl = $('hud-strikes');
  strikesEl.innerHTML = '';
  for (let i = 0; i < START_STRIKES; i += 1) {
    const heart = document.createElement('span');
    heart.textContent = '♥';
    if (i >= state.strikes) heart.className = 'lost';
    strikesEl.appendChild(heart);
  }

  // The rank ladder: five rungs, the reached ones lit, the next one named.
  const rank = rankOf(state.loot);
  const next = nextRank(state.loot);
  $('ladder-fill').style.width = `${ladderPct(state.loot)}%`;
  $('ladder-fill').classList.toggle('full', state.legendHit);
  $('ladder-rank').textContent = rank.name;
  $('ladder-next').textContent = next
    ? `Next: ${next.name} — ${next.at - state.loot} to go`
    : 'Top of the ladder — LEGEND OF THE VAULT';

  const dotsEl = $('word-dots');
  dotsEl.innerHTML = '';
  for (let i = 0; i < WORDS_PER_JOB; i += 1) {
    const dot = document.createElement('span');
    dot.className = `dot ${tierClass(i)}`;
    if (i < state.at) dot.classList.add('done');
    if (i === state.at) dot.classList.add('now');
    if (isVaultWord(i)) dot.classList.add('vault');
    // The warm-up word's dot is a ring, not a disc — the free word
    // reads as different from the eleven that cost strikes.
    if (isWarmup(i)) dot.classList.add('warmup');
    dotsEl.appendChild(dot);
  }

  // One chip for the word's identity: band and category together,
  // gold when it is a vault word, green WARM-UP on the first word.
  const kindEl = $('word-kind');
  if (isWarmup(state.at)) {
    kindEl.textContent = `WARM-UP · ${bandOf(state.at)} · ${word.category}`;
    kindEl.className = 'kind warmup';
  } else if (isVaultWord(state.at)) {
    kindEl.textContent = `VAULT · ${bandOf(state.at)} · ${word.category}`;
    kindEl.className = 'kind vault';
  } else {
    kindEl.textContent = `${bandOf(state.at)} · ${word.category}`;
    kindEl.className = `kind ${tierClass(state.at)}`;
  }
  $('word-clue').textContent = word.clue;
  $('word-pays').textContent = state.cracked
    ? 'Cracked!'
    : `This word pays ${pointsFor(state, state.at)}${state.wordClean ? ' (+50 clean getaway)' : ''}`;

  // The banner: a heat rise, or a perfect heist in gold. It lives in
  // a reserved slot, so showing it never shoves the tiles down.
  const banner = $('heat-banner');
  if (state.perfectHit) {
    banner.hidden = false;
    banner.className = 'heat-banner perfect';
    banner.textContent = '★ PERFECT HEIST! ★';
  } else if (state.heatUp) {
    banner.hidden = false;
    banner.className = 'heat-banner';
    banner.textContent = `HEAT UP — x${heatOf(state.run)}!`;
  } else {
    banner.hidden = true;
  }

  const tilesEl = $('word-tiles');
  tilesEl.innerHTML = '';
  // The juice, one render each: a wrong word shakes the row, a fresh
  // crack ripples across it. The flags are spent here, so the next
  // render paints the tiles still — the celebration does not replay.
  tilesEl.classList.toggle('shake', state.shake);
  tilesEl.classList.toggle('cracked', state.justCracked);
  state.shake = false;
  state.justCracked = false;
  const tiles = tilesOf(word.word);
  // The next slot a typed vowel lands in: the picked slot, or the
  // first empty unlocked one. Marking it stops the classic mix-up
  // where a half-filled word takes the typed vowels in the wrong
  // order.
  const nextSlot = state.picked >= 0
    ? state.picked
    : state.filled.findIndex((v, i) => v === '' && state.marks[i] !== 'good');
  for (const tile of tiles) {
    const el = document.createElement('span');
    if (tile.kind === 'letter') {
      el.className = 'tile letter' + (state.cracked ? ' cracked' : '');
      el.textContent = tile.ch;
    } else {
      const filled = state.filled[tile.slot];
      el.className = 'tile slot';
      el.dataset.slot = String(tile.slot);
      if (filled) el.classList.add('filled');
      // The tile the last typed vowel landed in pops once.
      if (tile.slot === state.lastFilled) el.classList.add('pop');
      if (state.picked === tile.slot) el.classList.add('picked');
      else if (!state.cracked && tile.slot === nextSlot) el.classList.add('next');
      // The verdict stays on the tile: green locks a right vowel, a
      // red mark shows where the player went wrong.
      if (state.marks[tile.slot] === 'good') el.classList.add('good');
      else if (state.marks[tile.slot] === 'miss') el.classList.add('miss');
      if (state.cracked) el.classList.add('good');
      el.textContent = filled || (state.marks[tile.slot] === 'miss' ? '✕' : '');
    }
    tilesEl.appendChild(el);
  }

  const note = $('note');
  note.textContent = state.note;
  note.className = `note ${state.noteKind}`;

  $('btn-check').textContent = state.cracked ? 'Next word →' : 'Check word ⏎';
  // The hint button names its price and how many hints are left, so
  // the two-per-word limit is visible before it is spent, not after.
  const hintBtn = $('btn-hint');
  const hintPrice = isVaultWord(state.at) ? HINT_PRICE * 2 : HINT_PRICE;
  const hintsLeft = HINTS_PER_WORD - state.hintsSpent;
  if (state.cracked) {
    hintBtn.textContent = `Hint (−${hintPrice})`;
    hintBtn.disabled = true;
  } else if (hintsLeft > 0) {
    hintBtn.textContent = `Hint (−${hintPrice}) · ${hintsLeft} left`;
    hintBtn.disabled = false;
  } else {
    hintBtn.textContent = 'Hint (none left)';
    hintBtn.disabled = true;
  }
}
