![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzz-zzz0910/vowel-heist/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzz-zzz0910/vowel-heist/reward.svg)

# Vowel Heist — The Grand Vault

Entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun.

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

A E I O U type a vowel · Backspace erases · Enter checks / next word · H reveals one vowel (25 loot, 50 on a vault word, 2 per word) · mouse or touch on the vowel keys and slots.

## The twist

You never see the vowels — you rebuild each word from its consonant skeleton and a clue alone, while the heat, the vaults and the ladder push you to play bold. A streak is worth more than a single word, a vault word is worth double, a clean vault crack is a perfect heist, and the ladder turns the whole job into a race: every guess is a small gamble on how hot you want to run.

## How to run it

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No build step, no network, no account.

```sh
python3 -m http.server --directory game 8000
```

## Screenshots

`screenshots/` holds three frames taken from the real game in a browser (seeded, so they are reproducible): the cover is a vault word mid-heist at heat x3 with the ladder nearly full and the verdict visible on the tiles, then the how-to-play screen with the vault door, then the end screen with its grade, rank title, loot breakdown, share card and loot bag.

## What v6 fixed (fresh-eyes playtest of v5)

The playtest played v5 as a first-time player and measured the frames, and found nine small things — no new features, all craft:

1. **The play screen left its bottom half empty** (the buttons ended at 531px of 800px) and the title screen left 130px empty at the bottom. Every screen is now centred in the frame, and the tiles and vowel keys are bigger, so the cover reads as a full frame instead of a half-empty one.
2. **The heat banner shoved the tiles down 47px** whenever it appeared. It now lives in a reserved slot, so the tiles never move.
3. **Typing when every slot was full did nothing at all.** It now answers: "All slots filled — press Enter to check!"
4. **The hint button hid the two-per-word limit** until it was spent. It now says how many hints are left ("Hint (−25) · 2 left") and goes grey at none left.
5. **The clock gave no warning** as time ran out. Under thirty seconds it turns red and pulses.
6. **The end screen scrolled the page by 20px**, which put a scrollbar in the judge's screenshot. The spacing is tighter now, and all three screens fit in 800px with no scrollbar.
7. **Two word pairs shared a consonant skeleton** (SLR: SAILOR/SOLAR; RBT: ROBOT/ORBIT), so a player could lose a strike to a skeleton two words share. SOLAR became ECLIPSE and ROBOT became ANDROID — every skeleton in the list is now unique.
8. **The tiles were dead.** The tile you just filled pops, a cracked word ripples across the row, and a wrong word shakes it — the feedback is visible in the frame, not only in the note line.
9. **The first-word view is unchanged in spirit** — same rules, same ladder, same 240-word vault — the fixes are all in how it reads and feels.
