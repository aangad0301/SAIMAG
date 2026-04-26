import type { QuestType, StatRewards } from './types';

// XP to advance from level L to L+1. Quadratic so progression slows naturally.
export function xpForLevel(level: number): number {
  return Math.floor(50 * level * level + 50 * level);
}

// Cumulative XP needed to reach `level` from level 1.
export function totalXpToReach(level: number): number {
  let sum = 0;
  for (let i = 1; i < level; i++) sum += xpForLevel(i);
  return sum;
}

// Given lifetime XP, return { level, xpIntoLevel, xpForNext }.
// Authoritative on the server; client mirrors it for instant UI feedback.
export function deriveLevel(totalXp: number): {
  level: number;
  xpIntoLevel: number;
  xpForNext: number;
} {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
    if (level > 999) break; // hard cap, defensive
  }
  return { level, xpIntoLevel: remaining, xpForNext: xpForLevel(level) };
}

// Avatar tier unlocks every 10 levels, capped at 5.
export function avatarTierForLevel(level: number): 1 | 2 | 3 | 4 | 5 {
  return Math.min(5, 1 + Math.floor(level / 10)) as 1 | 2 | 3 | 4 | 5;
}

// Quest XP formula. See README §4.
export function computeQuestXp(
  difficulty: number,
  type: QuestType,
  streakDays: number
): number {
  const base = 20 * difficulty;
  const typeMult = type === 'MAIN' ? 1.5 : 1.0;
  const streakMult = 1 + Math.min(streakDays, 30) * 0.02;
  return Math.round(base * typeMult * streakMult);
}

// Penalty for missed quests (only applied when penaltiesEnabled).
export function computeMissPenalty(
  difficulty: number,
  type: QuestType
): { xp: number; statDelta: StatRewards } {
  const base = 20 * difficulty;
  const typeMult = type === 'MAIN' ? 1.5 : 1.0;
  return {
    xp: -Math.round(base * typeMult * 0.5),
    statDelta: { DISCIPLINE: -1 },
  };
}

export const STAT_MIN = 0;
export const STAT_MAX = 9999;

export function clampStat(value: number): number {
  return Math.max(STAT_MIN, Math.min(STAT_MAX, value));
}
