// dealer.js — the dice and the deal. A tiny seeded random source
// (mulberry32) so a screenshot seed always deals the same hand, plus
// the helpers that pick the twelve words of one job.
//
// The ramp is by puzzle size, not by word length: length is not
// difficulty — the number of vowels is. Each job draws four words
// from each vowel-count pool (two vowels, three vowels, four or more),
// so the Street band asks for two vowels, Rooftop for three and
// Mastermind for four or more. Inside a band the shortest word comes
// first, so the ramp climbs steadily instead of jumping around.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function roll() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle of a copy, driven by `roll`.
export function shuffle(list, roll) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(roll() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Pick one element of a list at random, driven by `roll`.
export function sample(list, roll) {
  return list[Math.floor(roll() * list.length)];
}

// How many vowel letters a word asks the player to restore.
export function vowelCount(word) {
  let n = 0;
  for (const ch of word) if ('AEIOU'.includes(ch)) n += 1;
  return n;
}

// Deal one job: four words from each vowel-count pool, each pool
// shuffled and then ordered by length so the shortest word of the band
// comes first. A stable tie-break keeps the deal deterministic per
// seed, which is what makes the screenshots reproducible. The hand
// always ramps — two-vowel Street words, three-vowel Rooftop words,
// four-plus-vowel Mastermind words — and the last word of each band
// is a vault word.
export function dealHand(wordList, count, roll) {
  const perBand = Math.floor(count / 3);
  const pools = { two: [], three: [], four: [] };
  for (const entry of wordList) {
    const n = vowelCount(entry.word);
    if (n <= 2) pools.two.push(entry);
    else if (n === 3) pools.three.push(entry);
    else pools.four.push(entry);
  }
  const byLength = (a, b) => {
    const byLen = a.word.length - b.word.length;
    if (byLen !== 0) return byLen;
    return a.word < b.word ? -1 : 1;
  };
  const hand = [];
  for (const pool of [pools.two, pools.three, pools.four]) {
    const picked = shuffle(pool, roll).slice(0, perBand).sort(byLength);
    hand.push(...picked);
  }
  return hand;
}
