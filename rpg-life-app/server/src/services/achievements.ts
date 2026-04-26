import { prisma } from '../db';

export const ACHIEVEMENTS = [
  { code: 'FIRST_QUEST',  title: 'First Steps',     description: 'Complete your first quest.' },
  { code: 'STREAK_3',     title: 'On a Roll',       description: '3-day streak.' },
  { code: 'STREAK_7',     title: 'Week Warrior',    description: '7-day streak.' },
  { code: 'STREAK_30',    title: 'Discipline Forged', description: '30-day streak.' },
  { code: 'LEVEL_5',      title: 'Apprentice',      description: 'Reach level 5.' },
  { code: 'LEVEL_10',     title: 'Adept',           description: 'Reach level 10.' },
  { code: 'LEVEL_20',     title: 'Veteran',         description: 'Reach level 20.' },
  { code: 'BALANCED',     title: 'Well-Rounded',    description: 'All stats above 25.' },
] as const;

/**
 * Idempotent: tries to unlock any achievements the user qualifies for now.
 * Called after each quest completion.
 */
export async function evaluateAchievements(userId: string) {
  const [user, stats, streak, completedCount] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.stat.findMany({ where: { userId } }),
    prisma.streak.findUnique({ where: { userId } }),
    prisma.quest.count({ where: { userId, status: 'COMPLETED' } }),
  ]);

  const unlocks: string[] = [];
  if (completedCount >= 1) unlocks.push('FIRST_QUEST');
  if ((streak?.current ?? 0) >= 3) unlocks.push('STREAK_3');
  if ((streak?.current ?? 0) >= 7) unlocks.push('STREAK_7');
  if ((streak?.current ?? 0) >= 30) unlocks.push('STREAK_30');
  if (user.level >= 5) unlocks.push('LEVEL_5');
  if (user.level >= 10) unlocks.push('LEVEL_10');
  if (user.level >= 20) unlocks.push('LEVEL_20');
  if (stats.length === 4 && stats.every((s) => s.value >= 25)) unlocks.push('BALANCED');

  for (const code of unlocks) {
    await prisma.achievement.upsert({
      where: { userId_code: { userId, code } } as any, // composite unique not auto-named; prisma generates
      update: {},
      create: { userId, code },
    }).catch(() => { /* unique race; ignore */ });
  }
}
