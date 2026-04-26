import { prisma } from '../db';
import {
  StatKey,
  StatRewards,
  avatarTierForLevel,
  clampStat,
  deriveLevel,
} from '@lifequest/shared';

/**
 * Apply an XP delta + per-stat deltas to a user atomically.
 *
 * - totalXp can never go negative (clamped at 0).
 * - level + avatarTier are recomputed from totalXp via shared formulas.
 * - Stats are upserted and clamped to [0, 9999].
 *
 * Returns the resulting derived state so the API can echo it back.
 */
export async function applyRewards(
  userId: string,
  xpDelta: number,
  statDeltas: StatRewards
) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      include: { stats: true },
    });

    const newTotalXp = Math.max(0, user.totalXp + xpDelta);
    const { level, xpIntoLevel, xpForNext } = deriveLevel(newTotalXp);
    const avatarTier = avatarTierForLevel(level);
    const leveledUp = level > user.level;

    await tx.user.update({
      where: { id: userId },
      data: { totalXp: newTotalXp, level, avatarTier },
    });

    const updatedStats: Record<StatKey, number> = {
      HEALTH: 0, INTELLIGENCE: 0, DISCIPLINE: 0, SOCIAL: 0,
    };
    for (const s of user.stats) updatedStats[s.key as StatKey] = s.value;

    for (const [key, delta] of Object.entries(statDeltas) as [StatKey, number][]) {
      if (!delta) continue;
      const current = updatedStats[key] ?? 0;
      const next = clampStat(current + delta);
      updatedStats[key] = next;
      await tx.stat.upsert({
        where: { userId_key: { userId, key } },
        update: { value: next },
        create: { userId, key, value: next },
      });
    }

    return {
      totalXp: newTotalXp,
      level,
      xpIntoLevel,
      xpForNext,
      avatarTier,
      stats: updatedStats,
      leveledUp,
    };
  });
}
