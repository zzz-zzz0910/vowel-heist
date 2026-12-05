// render.js — draws the game state into the DOM. It never changes the
// rules; it only shows what game.js says, so a screenshot is the state.
import { tilesOf, vowelsOf, formatTime, accuracy, WORDS_PER_GAME, START_STRIKES } from './game.js';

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

function renderPlay(state) {
  const word = state.words[state.index];
  $('hud-score').textContent = state.score;
  $('hud-streak').textContent = state.streak;
  $('hud-timer').textContent = formatTime(state.timeLeft);

  const hearts = $('hud-hearts');
  hearts.innerHTML = '';
  for (let i = 0; i < START_STRIKES; i += 1) {
    const heart = document.createElement('span');
    heart.textContent = '♥';
    if (i >= state.strikes) heart.className = 'lost';
    hearts.appendChild(heart);
  }

  $('word-progress').textContent = `Word ${state.index + 1} of ${WORDS_PER_GAME}`;
  $('word-category').textContent = word.category;
  $('word-clue').textContent = word.clue;

  const tilesEl = $('word-tiles');
  tilesEl.innerHTML = '';
  const tiles = tilesOf(word.word);
  for (const tile of tiles) {
    const el = document.createElement('span');
    if (tile.kind === 'letter') {
      el.className = 'tile letter' + (state.solved ? ' solved' : '');
      el.textContent = tile.ch;
    } else {
      const filled = state.filled[tile.slot];
      el.className = 'tile slot';
      el.dataset.slot = String(tile.slot);
      if (filled) el.classList.add('filled');
      if (state.selected === tile.slot) el.classList.add('selected');
      if (state.lastCheck && state.lastCheck.correct[tile.slot]) el.classList.add('good');
      else if (state.lastCheck && filled) el.classList.add('bad');
      if (state.solved) el.classList.add('good');
      el.textContent = filled || '';
    }
    tilesEl.appendChild(el);
  }

  const feedback = $('feedback');
  feedback.textContent = state.message;
  feedback.className = `feedback ${state.messageKind}`;

  $('btn-check').textContent = state.solved ? 'Next word →' : 'Check word ⏎';
}

function renderOver(state) {
  const title = $('over-title');
  const line = $('over-line');
  if (state.overReason === 'done') {
    title.textContent = 'CASE CLOSED!';
    line.textContent = 'You restored every word before time ran out.';
  } else if (state.overReason === 'time') {
    title.textContent = 'TIME RAN OUT!';
    line.textContent = 'The Burglar slipped away as the clock hit zero.';
  } else {
    title.textContent = 'OUT OF STRIKES!';
    line.textContent = 'Three wrong words — the Burglar got away this time.';
  }
  $('over-score').textContent = state.score;
  $('over-words').textContent = `${state.stats.restored}/${WORDS_PER_GAME}`;
  $('over-streak').textContent = state.bestStreak;
  $('over-accuracy').textContent = `${accuracy(state)}%`;
  $('over-hints').textContent = state.stats.hints;
}
