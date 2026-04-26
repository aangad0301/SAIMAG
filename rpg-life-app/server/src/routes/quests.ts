import { Router } from 'express';
import { prisma } from '../db';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { generateDailyQuests } from '../services/questGenerator';
import { applyRewards } from '../services/xp';
import { bumpStreakForMainCompletion } from '../services/streak';
import { evaluateAchievements } from '../services/achievements';
import { computeMissPenalty, StatRewards } from '@lifequest/shared';

const router = Router();
router.use(requireAuth);

router.get('/today', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const quests = await generateDailyQuests(userId);
    res.json({ quests });
  } catch (err) { next(err); }
});

router.post('/generate', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    // Force regen: wipe today's PENDING quests, then re-create.
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    await prisma.quest.deleteMany({
      where: { userId, dueDate: today, status: 'PENDING' },
    });
    const quests = await generateDailyQuests(userId);
    res.json({ quests });
  } catch (err) { next(err); }
});

router.post('/:id/complete', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const quest = await prisma.quest.findUnique({ where: { id: req.params.id } });
    if (!quest || quest.userId !== userId) return res.status(404).json({ error: 'Not found' });
    if (quest.status !== 'PENDING') return res.status(409).json({ error: 'Already resolved' });

    await prisma.quest.update({
      where: { id: quest.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });

    if (quest.type === 'MAIN') await bumpStreakForMainCompletion(userId);

    const result = await applyRewards(
      userId,
      quest.xpReward,
      (quest.statRewards as object) as StatRewards
    );
    await evaluateAchievements(userId);

    res.json({ quest: { ...quest, status: 'COMPLETED' }, result });
  } catch (err) { next(err); }
});

router.post('/:id/skip', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const quest = await prisma.quest.findUnique({ where: { id: req.params.id } });
    if (!quest || quest.userId !== userId) return res.status(404).json({ error: 'Not found' });
    if (quest.status !== 'PENDING') return res.status(409).json({ error: 'Already resolved' });

    await prisma.quest.update({
      where: { id: quest.id },
      data: { status: 'MISSED' },
    });

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.penaltiesEnabled) {
      const { xp, statDelta } = computeMissPenalty(quest.difficulty, quest.type);
      const result = await applyRewards(userId, xp, statDelta);
      return res.json({ quest: { ...quest, status: 'MISSED' }, result });
    }

    res.json({ quest: { ...quest, status: 'MISSED' }, result: null });
  } catch (err) { next(err); }
});

export default router;
