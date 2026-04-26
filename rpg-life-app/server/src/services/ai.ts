import { prisma } from '../db';
import { env } from '../env';
import { STAT_KEYS, StatKey } from '@lifequest/shared';

/**
 * Adapter for LLM calls. Falls back to a deterministic, offline brief when
 * no API key is configured — the app stays usable with zero credentials.
 */
export async function buildMissionBrief(userId: string): Promise<string> {
  const [user, stats, todayQuests, streak] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.stat.findMany({ where: { userId } }),
    prisma.quest.findMany({
      where: { userId, dueDate: { gte: startOfTodayUtc() } },
    }),
    prisma.streak.findUnique({ where: { userId } }),
  ]);

  const statMap = Object.fromEntries(stats.map((s) => [s.key, s.value])) as Record<StatKey, number>;
  const weakest = STAT_KEYS.reduce((a, b) =>
    (statMap[a] ?? 0) <= (statMap[b] ?? 0) ? a : b
  );
  const main = todayQuests.find((q) => q.type === 'MAIN');
  const sides = todayQuests.filter((q) => q.type === 'SIDE').length;

  if (!env.openaiApiKey) {
    // Offline fallback. Tight, second person, no fluff.
    const parts: string[] = [];
    parts.push(`Day ${(streak?.current ?? 0) + 1} of your streak, ${user.displayName}.`);
    if (main) parts.push(`Main quest: ${main.title} (+${main.xpReward} XP).`);
    parts.push(`${sides} side quest${sides === 1 ? '' : 's'} on the board.`);
    parts.push(`Your ${weakest.toLowerCase()} stat needs love today — pick a quest that nudges it.`);
    return parts.join(' ');
  }

  // LLM path — kept tiny & dependency-free (uses fetch).
  const prompt = `You are the narrator of a life-RPG app. Write a single concise paragraph (max 60 words), second person, motivating but not corny. Today's main quest: ${main?.title ?? 'none'}. Side quests: ${sides}. Streak: ${streak?.current ?? 0}. Weakest stat: ${weakest}.`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 120,
    }),
  });
  const data: any = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() ?? '';
}

function startOfTodayUtc(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}
