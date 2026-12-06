// ranks.js — the rank ladder and the final grade. Spelling Bee taught
// us that a visible ladder beats a bare number: five named ranks with
// loot thresholds, so the player always sees the next rank and how far
// away it is. Climbing to MASTER BURGLAR pays a legend bonus once.
//
// The rungs are tuned so the ladder stays a chase to the last word:
// the top rung sits at 4,200, so only a near-perfect run tops it, and
// it happens on the last word — the earlier rungs fall as the job goes
// on, never all at once.
export const RANKS = [
  { at: 0, name: 'PICKPOCKET' },
  { at: 800, name: 'SMOOTH OPERATOR' },
  { at: 1700, name: 'SAFE CRACKER' },
  { at: 2800, name: 'MASTER BURGLAR' },
  { at: 4200, name: 'LEGEND OF THE VAULT' },
];
export const LEGEND_AT = 2800;
export const LEGEND_BONUS = 200;

// The rank a loot total has reached: the highest rung at or below it.
export function rankOf(loot) {
  let rank = RANKS[0];
  for (const rung of RANKS) {
    if (loot >= rung.at) rank = rung;
  }
  return rank;
}

// The next rung up, or null when the player already tops the ladder.
export function nextRank(loot) {
  for (const rung of RANKS) {
    if (loot < rung.at) return rung;
  }
  return null;
}

// How far along the ladder the loot has climbed, 0 to 100.
export function ladderPct(loot) {
  const top = RANKS[RANKS.length - 1].at;
  return Math.min(100, Math.round((100 * loot) / top));
}

// The final grade: S for a perfect job, down to D for a short one.
// The warm-up word counts like any other for the grade — it is free
// to get wrong, not free to skip.
export function gradeOf(restored, total) {
  if (restored >= total) return 'S';
  if (restored >= 10) return 'A';
  if (restored >= 7) return 'B';
  if (restored >= 4) return 'C';
  return 'D';
}
