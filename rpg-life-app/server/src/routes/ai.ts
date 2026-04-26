import { Router } from 'express';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { buildMissionBrief } from '../services/ai';

const router = Router();
router.use(requireAuth);

router.get('/mission-brief', async (req, res, next) => {
  try {
    const userId = (req as AuthedRequest).userId;
    const brief = await buildMissionBrief(userId);
    res.json({ brief });
  } catch (err) { next(err); }
});

export default router;
