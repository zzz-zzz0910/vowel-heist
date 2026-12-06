// keys.js — the player's hands: keyboard and buttons, forwarded to
// the rules and then re-painted. Nothing here decides a score.
import {
  placeVowel, chooseSlot, eraseSlot, clearWord, judgeWord, advance,
  spendHint, beginJob, VOWELS,
} from './heist.js';
import { render } from './board.js';

export function wireInput(state) {
  const $ = (id) => document.getElementById(id);

  document.addEventListener('keydown', (event) => {
    // A clicked button keeps focus, and Enter would both run this
    // handler and re-click the button — checking a word and clearing
    // it in one press. Stop the button's own activation; this handler
    // decides what Enter does.
    if ((event.key === 'Enter' || event.key === ' ') && event.target instanceof HTMLButtonElement) {
      event.preventDefault();
    }
    if (state.phase === 'title') {
      if (event.key === 'Enter') {
        beginJob(state);
        render(state);
      }
      return;
    }
    if (state.phase === 'over') {
      if (event.key === 'Enter') {
        state.phase = 'title';
        render(state);
      }
      return;
    }
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key)) {
      placeVowel(state, key);
      render(state);
    } else if (event.key === 'Backspace') {
      eraseSlot(state);
      render(state);
    } else if (event.key === 'Enter') {
      if (state.cracked) advance(state);
      else judgeWord(state);
      render(state);
    } else if (key === 'H') {
      spendHint(state);
      render(state);
    } else if (key === 'C') {
      // C clears the word too — a keyboard player should not have to
      // reach for the mouse to start a word over.
      clearWord(state);
      render(state);
    }
  });

  $('btn-start').addEventListener('click', () => {
    beginJob(state);
    render(state);
  });
  $('btn-again').addEventListener('click', () => {
    state.phase = 'title';
    render(state);
  });
  $('btn-check').addEventListener('click', () => {
    if (state.cracked) advance(state);
    else judgeWord(state);
    render(state);
  });
  $('btn-hint').addEventListener('click', () => {
    spendHint(state);
    render(state);
  });
  $('btn-clear').addEventListener('click', () => {
    clearWord(state);
    render(state);
  });

  document.querySelectorAll('.vowel-key').forEach((button) => {
    button.addEventListener('click', () => {
      placeVowel(state, button.dataset.vowel);
      render(state);
    });
  });

  // Slots are clickable: click one to fill that slot first.
  $('word-tiles').addEventListener('click', (event) => {
    const slot = event.target.closest('.tile.slot');
    if (!slot) return;
    chooseSlot(state, Number(slot.dataset.slot));
    render(state);
  });

  // Copy the end-of-job share card as plain text.
  const copyBtn = $('btn-copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = state.shareText || '';
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied!';
      } catch {
        copyBtn.textContent = 'Copy failed — select the card';
      }
      setTimeout(() => { copyBtn.textContent = 'Copy my result'; }, 2000);
    });
  }

  // Buttons give up focus after a click, so a later Enter never
  // re-clicks the button the player last touched.
  document.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => button.blur());
  });
}
