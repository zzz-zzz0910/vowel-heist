// endcard.js — paints the end of the job: the grade, the rank the
// loot earned, the breakdown, the share card and the loot bag. The
// share card is the Wordle lesson: one compact mark per word, so the
// whole run reads at a glance — gold for a perfect heist, green for a
// clean crack, amber for a crack that needed help, dark for a word
// that got away.
//
// v7 keeps the tight spacing that fits the whole screen in 800
// pixels with no scrollbar: the grade, the rank, one breakdown line,
// the share card, the loot bag and the four stats, all above the
// fold.
import { accuracy, WORDS_PER_JOB } from './heist.js';
import { gradeOf, rankOf } from './ranks.js';

const $ = (id) => document.getElementById(id);

// The share-card mark for one word's outcome.
function markOf(outcome) {
  if (outcome === 'perfect') return '◆';
  if (outcome === 'clean') return '●';
  if (outcome === 'helped') return '▲';
  return '✕';
}

export function renderOver(state) {
  const grade = gradeOf(state.tally.restored, WORDS_PER_JOB);
  $('over-grade').textContent = grade;
  $('over-grade').dataset.grade = grade;
  $('over-rank').textContent = rankOf(state.loot).name;
  const title = $('over-title');
  const line = $('over-line');
  if (state.ending === 'done') {
    title.textContent = state.legendHit ? 'THE VAULT IS EMPTY!' : 'JOB DONE!';
    line.textContent = state.legendHit
      ? 'Every word cracked and the ladder topped — the grand vault is yours.'
      : 'You cracked every word and walked out with the loot.';
  } else if (state.ending === 'time') {
    title.textContent = 'TIME RAN OUT!';
    line.textContent = 'The Burglar slipped away as the clock hit zero.';
  } else {
    // Strikes only ever run out after the warm-up word: word one is
    // free, so three wrong words here means three real ones.
    title.textContent = 'OUT OF STRIKES!';
    line.textContent = 'Three wrong words — the Burglar got away this time.';
  }
  $('over-loot').textContent = state.loot;
  // One line for the whole breakdown: the four boxes it replaces said
  // the same numbers with four times the chrome.
  const parts = [`${state.breakdown.words} word loot`];
  if (state.breakdown.clean > 0) parts.push(`${state.breakdown.clean} clean`);
  if (state.breakdown.perfect > 0) parts.push(`${state.breakdown.perfect} perfect`);
  if (state.breakdown.legend > 0) parts.push(`${state.breakdown.legend} legend`);
  $('over-breakdown').textContent = parts.join(' + ');

  // The loot bag: every cracked word with its points, vaults in gold.
  const bagEl = $('over-bag');
  bagEl.innerHTML = '';
  if (state.lootBag.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'bag-empty';
    empty.textContent = 'Nothing in the bag — the Burglar kept it all.';
    bagEl.appendChild(empty);
  } else {
    for (const item of state.lootBag) {
      const chip = document.createElement('span');
      chip.className = 'bag-chip' + (item.vault ? ' vault' : '');
      chip.textContent = `${item.word} `;
      const pts = document.createElement('span');
      pts.textContent = `+${item.points}`;
      chip.appendChild(pts);
      bagEl.appendChild(chip);
    }
  }

  // The share card: one mark per word, in a single row of twelve.
  const shareEl = $('over-share');
  shareEl.innerHTML = '';
  for (let i = 0; i < WORDS_PER_JOB; i += 1) {
    const outcome = state.outcomes[i] || 'missed';
    const cell = document.createElement('span');
    cell.className = `share-cell ${outcome}`;
    cell.textContent = markOf(outcome);
    cell.title = state.hand[i] ? state.hand[i].word : '';
    shareEl.appendChild(cell);
  }

  $('over-words').textContent = `${state.tally.restored}/${WORDS_PER_JOB}`;
  $('over-run').textContent = state.bestRun;
  $('over-heat').textContent = `x${state.bestHeat}`;
  $('over-accuracy').textContent = `${accuracy(state)}%`;
}
