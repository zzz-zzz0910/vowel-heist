![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzz-zzz0910/vowel-heist/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzz-zzz0910/vowel-heist/reward.svg)

# Vowel Heist — The Grand Vault

Entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun.

**Steal the vowels back.**

The Vowel Burglar struck overnight and stole every vowel from the words. Only you can put them back — and this time he hit the grand vault.

## Rules

- Each word comes with a category and a clue — and only its consonants. Type **A E I O U** (or tap the vowel keys) to fill the empty slots, left to right. Click a slot to fill that one first. Press **Enter** to check.
- A cracked word pays **100 loot**. Right vowels **lock green** and stay; wrong ones are **marked red**. A wrong word costs one of your **3 strikes** — and cools your heat right off.
- **Heat:** crack words in a row and your pay multiplies — **x2** after two in a row, **x3** after four. The heat is where the big loot lives.
- **Vault words:** words 4, 8 and 12 are vault words. They pay **double**, and hints on them cost double.
- **Perfect heist:** crack a vault word clean — no wrong vowel, no hint — and it pays **+150** instead of the usual +50 clean bonus.
- **The ladder:** five ranks from PICKPOCKET to LEGEND OF THE VAULT. Reach **MASTER BURGLAR (2,800 loot)** and the vault pays a **+200 legend bonus** on the spot.
- The job ramps up by puzzle size: Street words ask for two vowels, Rooftop words for three, Mastermind words for four or more. 12 words, 3 strikes, 2 minutes 30 seconds. **240 words in 12 categories**, so no two jobs deal alike.

## Controls

A E I O U type a vowel · Backspace erases · C clears · Enter checks / next word · H reveals one vowel (25 loot, 50 on a vault word, 2 per word) · mouse or touch on the vowel keys and slots.

## The twist

You never see the vowels — you rebuild each word from its consonant skeleton and a clue alone, while the heat, the vaults and the ladder push you to play bold. A streak is worth more than a single word, a vault word is worth double, a clean vault crack is a perfect heist, and the ladder turns the whole job into a race: every guess is a small gamble on how hot you want to run.

## How to run it

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No build step, no network, no account.

```sh
python3 -m http.server --directory game 8000
```

## Screenshots

`screenshots/` holds three frames taken from the real game in a browser (seeded at 14, so they are reproducible): the cover is a vault word mid-heist — PANCAKE, with the verdict visible on the tiles — then the how-to-play screen with the vault door, then the end screen with its grade, rank title, loot breakdown, share card and loot bag.

## What v7 changed (first-read pass on v6)

v6 was already tight; v7 is five small things that make the first ten seconds land:

1. **The concept is one line.** "Steal the vowels back." now sits under the title in big gold type, and in the share card too — the judge reads the game before the rules.
2. **The first word is a warm-up.** Word 1 never costs a strike: a first-time player learns the ropes free, and the chip says WARM-UP in green (never gold, so it never reads as a vault word). The note on word 2 says the warm-up is over and strikes count from here.
3. **The clue is bigger.** 21px to 24px, the biggest line on the play screen — the puzzle reads before the chrome does.
4. **The cover word is PANCAKE.** Seed 14 deals the most instantly readable vault word the dealer offers (a flat cake, best with syrup), with BERLIN as a friendly two-vowel warm-up. The staging is the same as v6: seven words cracked clean, then the vault word stumbled once, verdict on the tiles.
5. **C clears the word.** A keyboard player no longer has to reach for the mouse to start a word over.
