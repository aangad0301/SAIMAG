import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { STAT_KEYS, StatKey, deriveLevel } from '@lifequest/shared';

const router = Router();

router.use(requireAuth);

router.get('/me', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const [user, stats, streak, goals] = await Promise.all([
      prisma.user.findUniqueOrThrow({ where: { id: userId } }),
      prisma.stat.findMany({ where: { userId } }),
      prisma.streak.findUnique({ where: { userId } }),
      prisma.goal.findMany({ where: { userId } }),
    ]);

    const statMap: Record<StatKey, number> = { HEALTH: 0, INTELLIGENCE: 0, DISCIPLINE: 0, SOCIAL: 0 };
    for (const s of stats) statMap[s.key as StatKey] = s.value;
    for (const k of STAT_KEYS) if (statMap[k] === undefined) statMap[k] = 0;

    const { level, xpIntoLevel, xpForNext } = deriveLevel(user.totalXp);

    res.json({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      level,
      xp: xpIntoLevel,
      xpForNext,
      totalXp: user.totalXp,
      avatarTier: user.avatarTier,
      penaltiesEnabled: user.penaltiesEnabled,
      stats: statMap,
      streak: {
        current: streak?.current ?? 0,
        longest: streak?.longest ?? 0,
        lastCheckIn: streak?.lastCheckIn ?? null,
      },
      goals: goals.map((g) => ({ category: g.category, weight: g.weight })),
    });
  } catch (err) { next(err); }
});

const patchSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  penaltiesEnabled: z.boolean().optional(),
  goals: z.array(z.object({
    category: z.enum(['FITNESS', 'STUDY', 'MINDFULNESS', 'SOCIAL', 'CAREER', 'CREATIVE']),
    weight: z.number().int().min(1).max(5),
  })).optional(),
});

router.patch('/me', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const body = patchSchema.parse(req.body);

    if (body.displayName || body.penaltiesEnabled !== undefined) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          ...(body.displayName ? { displayName: body.displayName } : {}),
          ...(body.penaltiesEnabled !== undefined ? { penaltiesEnabled: body.penaltiesEnabled } : {}),
        },
      });
    }

    if (body.goals) {
      // Replace-all semantics for goals.
      await prisma.goal.deleteMany({ where: { userId } });
      if (body.goals.length > 0) {
        await prisma.goal.createMany({
          data: body.goals.map((g) => ({ userId, category: g.category, weight: g.weight })),
        });
      }
    }

    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
