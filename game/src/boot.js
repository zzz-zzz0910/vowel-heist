// boot.js — starts Vowel Heist: The Grand Vault. With ?shot=play|howto|end
// it stages one screenshot scene and holds it still; otherwise it opens
// on the title screen and the clock runs once the job starts. v7's
// frames are taken at seed 14 (?shot=play&seed=14 and friends): the
// cover word is PANCAKE, the first word BERLIN.
import { WORDS } from './lexicon.js';
import { mulberry32 } from './dealer.js';
import { createJob, tickDown, formatClock } from './heist.js';
import { render } from './board.js';
import { wireInput } from './keys.js';
import { stageScene } from './stills.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const shot = params.get('shot');
// A ?seed= makes the deal deterministic (screenshots); otherwise the
// dealer starts from a fresh random seed, so no two jobs deal alike.
const seed = seedParam === null
  ? Math.floor(Math.random() * 2147483647)
  : Number(seedParam);
const roll = mulberry32(Number.isFinite(seed) ? seed : 1);

const state = createJob(WORDS, roll);
// Exposed for automated play-testing only: the game never reads it back.
window.__heist = state;
wireInput(state);

if (shot) {
  // Staged frames hold still: no clock, no interval, no re-paint.
  stageScene(state, shot);
  render(state);
} else {
  render(state);
  // The clock tick touches only the clock element — it used to re-paint
  // the whole play screen every second, rebuilding the strikes, the
  // dots and every tile sixty times a minute for a number that changes
  // by one. The tick also flips the low-time warning on and off, which
  // is a class toggle on that same element, not a re-paint. The
  // interval waits on the title screen: the clock starts with the job,
  // not with the page.
  const clockEl = document.getElementById('hud-clock');
  const tick = setInterval(() => {
    if (state.phase === 'play') {
      tickDown(state);
      if (state.phase === 'over') {
        clearInterval(tick);
        render(state);
      } else {
        clockEl.textContent = formatClock(state.secondsLeft);
        clockEl.classList.toggle('low', state.secondsLeft <= 30 && state.secondsLeft > 0);
      }
    } else if (state.phase === 'over') {
      clearInterval(tick);
      render(state);
    }
  }, 1000);
}
