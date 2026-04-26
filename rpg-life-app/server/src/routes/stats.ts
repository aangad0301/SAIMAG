import { Router } from 'express';
import { prisma } from '../db';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { STAT_KEYS, StatKey } from '@lifequest/shared';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const stats = await prisma.stat.findMany({ where: { userId } });
    const map: Record<StatKey, number> = { HEALTH: 0, INTELLIGENCE: 0, DISCIPLINE: 0, SOCIAL: 0 };
    for (const s of stats) map[s.key as StatKey] = s.value;
    for (const k of STAT_KEYS) if (map[k] === undefined) map[k] = 0;
    res.json({ stats: map });
  } catch (err) { next(err); }
});

export default router;
