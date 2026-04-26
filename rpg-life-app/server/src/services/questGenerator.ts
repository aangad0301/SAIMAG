import { prisma } from '../db';
import {
  GoalCategory,
  QuestType,
  StatRewards,
  computeQuestXp,
} from '@lifequest/shared';

interface Template {
  title: string;
  description: string;
  category: GoalCategory;
  difficulty: 1 | 2 | 3 | 4 | 5;
  statRewards: StatRewards;
}

// Curated starter pool. The AI service can extend/replace this list.
const TEMPLATES: Template[] = [
  { title: '20-min walk',         description: 'Get outside and move.',           category: 'FITNESS',     difficulty: 1, statRewards: { HEALTH: 1 } },
  { title: '30-min cardio',       description: 'Run, bike, or swim.',             category: 'FITNESS',     difficulty: 3, statRewards: { HEALTH: 3, DISCIPLINE: 1 } },
  { title: 'Strength session',    description: '45-min weight workout.',          category: 'FITNESS',     difficulty: 4, statRewards: { HEALTH: 4, DISCIPLINE: 1 } },
  { title: 'Read 20 pages',       description: 'Non-fiction or technical book.',  category: 'STUDY',       difficulty: 2, statRewards: { INTELLIGENCE: 2 } },
  { title: 'Deep-work block',     description: '90 mins, no notifications.',      category: 'STUDY',       difficulty: 4, statRewards: { INTELLIGENCE: 3, DISCIPLINE: 2 } },
  { title: 'Meditate 10 min',     description: 'Box-breathing or guided.',        category: 'MINDFULNESS', difficulty: 1, statRewards: { DISCIPLINE: 1, HEALTH: 1 } },
  { title: 'Journal 1 page',      description: 'Reflect on the day.',             category: 'MINDFULNESS', difficulty: 2, statRewards: { DISCIPLINE: 2 } },
  { title: 'Reach out to friend', description: 'Send a meaningful message.',      category: 'SOCIAL',      difficulty: 1, statRewards: { SOCIAL: 2 } },
  { title: 'Have a real convo',   description: '20-min call with someone you care about.', category: 'SOCIAL', difficulty: 3, statRewards: { SOCIAL: 3 } },
  { title: 'Ship one thing',      description: 'Close one open work item end-to-end.', category: 'CAREER', difficulty: 4, statRewards: { DISCIPLINE: 2, INTELLIGENCE: 2 } },
  { title: 'Creative practice',   description: '30 mins of music, drawing, or writing.', category: 'CREATIVE', difficulty: 2, statRewards: { INTELLIGENCE: 1, DISCIPLINE: 1 } },
];

function startOfTodayUtc(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

// Deterministic shuffle so two calls in the same minute don't churn quests.
function seededShuffle<T>(arr: T[], seed: number): T[] {
  const out = arr.slice();
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Generate today's quest list for a user.
 *
 * Strategy:
 *  - 1 MAIN quest, 3 SIDE quests (free tier defaults).
 *  - Bias toward the user's weighted goals.
 *  - Adjust difficulty by recent completion rate (last 7 days).
 *  - Idempotent per-day: returns existing quests if already generated.
 */
export async function generateDailyQuests(userId: string) {
  const today = startOfTodayUtc();

  const existing = await prisma.quest.findMany({
    where: { userId, dueDate: today },
    orderBy: [{ type: 'asc' }, { difficulty: 'desc' }],
  });
  if (existing.length > 0) return existing;

  const [user, goals, recent, streak] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.goal.findMany({ where: { userId } }),
    prisma.quest.findMany({
      where: {
        userId,
        dueDate: { gte: new Date(today.getTime() - 7 * 86_400_000) },
      },
    }),
    prisma.streak.findUnique({ where: { userId } }),
  ]);

  const completionRate = recent.length === 0
    ? 0.5
    : recent.filter((q) => q.status === 'COMPLETED').length / recent.length;

  // Difficulty bump: high completion → harder; low → easier. Clamp 1..5.
  const difficultyShift = completionRate > 0.8 ? 1 : completionRate < 0.4 ? -1 : 0;
  const adjust = (d: number) => Math.max(1, Math.min(5, d + difficultyShift));

  const goalCategories = new Set(goals.map((g) => g.category));
  const goalWeight = new Map(goals.map((g) => [g.category, g.weight]));
  const pool = goals.length === 0
    ? TEMPLATES
    : TEMPLATES.filter((t) => goalCategories.has(t.category));
  const finalPool = pool.length >= 4 ? pool : TEMPLATES;

  // Weighted-ish pick: replicate templates by goal weight before shuffling.
  const weighted: Template[] = [];
  for (const t of finalPool) {
    const w = goalWeight.get(t.category) ?? 1;
    for (let i = 0; i < w; i++) weighted.push(t);
  }

  const shuffled = seededShuffle(weighted, today.getUTCDate() + user.id.length);
  const picked: Template[] = [];
  const seen = new Set<string>();
  for (const t of shuffled) {
    if (seen.has(t.title)) continue;
    picked.push(t);
    seen.add(t.title);
    if (picked.length >= 4) break;
  }

  const streakDays = streak?.current ?? 0;
  const toCreate = picked.map((t, i) => {
    const type: QuestType = i === 0 ? 'MAIN' : 'SIDE';
    const difficulty = adjust(t.difficulty) as 1 | 2 | 3 | 4 | 5;
    return {
      userId,
      title: t.title,
      description: t.description,
      category: t.category,
      type,
      difficulty,
      xpReward: computeQuestXp(difficulty, type, streakDays),
      statRewards: t.statRewards as object,
      dueDate: today,
    };
  });

  await prisma.quest.createMany({ data: toCreate });
  return prisma.quest.findMany({
    where: { userId, dueDate: today },
    orderBy: [{ type: 'asc' }, { difficulty: 'desc' }],
  });
}
