// input.js — keyboard and mouse. It forwards what the player does to the
// rules in game.js, then asks render.js to show the new state.
import { fillVowel, selectSlot, clearSlot, checkWord, nextWord, useHint, VOWELS } from './game.js';

export function wireInput(state, render, begin) {
  // The on-screen vowel keys (mouse / touch).
  document.querySelectorAll('.vowel-key').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.phase !== 'play') return;
      fillVowel(state, btn.dataset.vowel);
      render(state);
    });
  });

  // Click a vowel slot to fill that one first.
  document.getElementById('word-tiles').addEventListener('click', (e) => {
    const slot = e.target.closest('[data-slot]');
    if (!slot) return;
    selectSlot(state, Number(slot.dataset.slot));
    render(state);
  });

  document.getElementById('btn-hint').addEventListener('click', () => {
    useHint(state);
    render(state);
  });
  document.getElementById('btn-clear').addEventListener('click', () => {
    clearSlot(state);
    render(state);
  });
  document.getElementById('btn-check').addEventListener('click', () => {
    if (state.phase !== 'play') return;
    if (state.solved) nextWord(state);
    else checkWord(state);
    render(state);
  });
  document.getElementById('btn-start').addEventListener('click', begin);
  document.getElementById('btn-again').addEventListener('click', begin);

  // The physical keyboard: vowels type, Backspace clears, Enter checks
  // (or moves on after a solved word), H asks for a hint.
  document.addEventListener('keydown', (e) => {
    if (state.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      begin();
      return;
    }
    if (state.phase === 'over' && e.key === 'Enter') {
      begin();
      return;
    }
    if (state.phase !== 'play') return;
    const key = e.key.toUpperCase();
    if (VOWELS.includes(key) && key.length === 1) {
      fillVowel(state, key);
      render(state);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      clearSlot(state);
      render(state);
    } else if (e.key === 'Enter') {
      if (state.solved) nextWord(state);
      else checkWord(state);
      render(state);
    } else if (key === 'H') {
      useHint(state);
      render(state);
    }
  });
}
