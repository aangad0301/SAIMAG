import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../db';
import { env } from '../env';
import { signToken } from '../middleware/auth';
import { STAT_KEYS } from '@lifequest/shared';

const router = Router();
const google = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

const credSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(1).max(50).optional(),
});

// Create the user + initialize all 4 stats at zero in one transaction.
async function createUser(email: string, displayName: string, passwordHash: string | null, googleId: string | null) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, displayName, passwordHash, googleId },
    });
    await tx.stat.createMany({
      data: STAT_KEYS.map((key) => ({ userId: user.id, key })),
    });
    await tx.streak.create({ data: { userId: user.id } });
    return user;
  });
}

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, displayName } = credSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser(email, displayName ?? email.split('@')[0], passwordHash, null);
    res.json({ token: signToken(user.id), userId: user.id });
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = credSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ token: signToken(user.id), userId: user.id });
  } catch (err) { next(err); }
});

router.post('/google', async (req, res, next) => {
  try {
    if (!google) return res.status(501).json({ error: 'Google login not configured' });
    const { idToken } = z.object({ idToken: z.string() }).parse(req.body);
    const ticket = await google.verifyIdToken({ idToken, audience: env.googleClientId });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.sub) return res.status(401).json({ error: 'Invalid Google token' });

    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId: payload.sub }, { email: payload.email }] },
    });
    if (!user) {
      user = await createUser(payload.email, payload.name ?? payload.email, null, payload.sub);
    } else if (!user.googleId) {
      user = await prisma.user.update({ where: { id: user.id }, data: { googleId: payload.sub } });
    }
    res.json({ token: signToken(user.id), userId: user.id });
  } catch (err) { next(err); }
});

export default router;
