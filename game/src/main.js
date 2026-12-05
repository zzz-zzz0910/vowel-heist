// main.js — boots Vowel Heist. With ?shot=start|play|end it stages one
// screenshot scene and holds it still; otherwise it opens the title screen
// and runs the 2-minute countdown once a game starts.
import { WORDS } from './words.js';
import { mulberry32 } from './rng.js';
import { createGame, startGame, tick } from './game.js';
import { render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const shot = params.get('shot');
// A ?seed= makes the deal deterministic (screenshots); otherwise the
// dealer starts from a fresh random seed, so no two games deal alike.
const seed = seedParam === null
  ? Math.floor(Math.random() * 2147483647)
  : Number(seedParam);
const rng = mulberry32(Number.isFinite(seed) ? seed : 1);
const state = createGame(WORDS, rng);

let timer = null;
function begin() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
  startGame(state);
  render(state);
  timer = setInterval(() => {
    tick(state);
    render(state);
    if (state.phase !== 'play') {
      clearInterval(timer);
      timer = null;
    }
  }, 1000);
}

wireInput(state, render, begin);
if (shot) {
  stageShot(state, shot);
  render(state);
} else {
  render(state);
}
