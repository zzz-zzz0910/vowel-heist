# Vowel Heist

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzz-zzz0910/vowel-heist/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzz-zzz0910/vowel-heist/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Bounty:** [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — $100 shared by the 10 best.

## The game

The Vowel Burglar struck overnight and stole every vowel from the words. Each round shows a word as its consonants only, plus a category and a clue — and you must restore the missing vowels before the 2-minute timer runs out. Restore 10 words; 3 wrong words and the Burglar gets away.

## Rules

- Each word comes with a **category** (Animal, Food, Technology, Nature, Space, Music) and a **clue**.
- The word is shown as tiles: consonants are printed, vowels are empty slots.
- A right word scores **100 points**, plus **25 for every word in your streak**.
- A wrong word costs **one of your 3 strikes** and resets your streak — but the vowels you got right stay filled.
- **Hint** reveals one vowel for −25 points (at most 2 per word).
- The game ends when you restore all 10 words, run out of strikes, or the 2-minute timer hits zero.

## Controls

- **A E I O U** — type a vowel into the next empty slot (or tap the on-screen vowel keys).
- **Click a slot** — fill that slot first.
- **Backspace** — clear a vowel.
- **Enter** — check the word (or move to the next word after a solved one).
- **H** — hint (reveals one vowel, −25 pts).

## The twist

You never see the vowels — you rebuild each word from its consonant skeleton and a clue alone. A skeleton like `C_MPT_R` plus "It runs programs" is a small puzzle every time, and the streak bonus rewards solving words back to back without a mistake.

## Play it

Static files, no build step, no network. Serve `game/` and open `index.html`:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## Files

- `game/index.html` — the page shell (title, play and end screens).
- `game/style.css` — the night-heist look: deep navy, gold, cream.
- `game/src/words.js` — the 60-word list with categories and clues.
- `game/src/rng.js` — the seeded random source and shuffle.
- `game/src/game.js` — the rules: state, scoring, strikes, timer, hints.
- `game/src/render.js` — draws the state into the DOM.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — stages the start / play / end screenshot scenes.
- `game/src/main.js` — boots the game (and reads `?shot=` for screenshots).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit.
- `screenshots/` — 3 screenshots of the game, taken from the real app in a browser.
