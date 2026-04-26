import { Router } from 'express';
import { prisma } from '../db';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { ACHIEVEMENTS } from '../services/achievements';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const unlocked = await prisma.achievement.findMany({ where: { userId } });
    const unlockedSet = new Map(unlocked.map((a) => [a.code, a.unlockedAt]));

    res.json({
      achievements: ACHIEVEMENTS.map((a) => ({
        ...a,
        unlocked: unlockedSet.has(a.code),
        unlockedAt: unlockedSet.get(a.code) ?? null,
      })),
    });
  } catch (err) { next(err); }
});

export default router;
