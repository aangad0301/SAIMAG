import express from 'express';
import cors from 'cors';
import { env } from './env';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import questRoutes from './routes/quests';
import statRoutes from './routes/stats';
import achievementRoutes from './routes/achievements';
import aiRoutes from './routes/ai';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/quests', questRoutes);
app.use('/stats', statRoutes);
app.use('/achievements', achievementRoutes);
app.use('/ai', aiRoutes);

// Centralised error handler — keeps route handlers terse.
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({ error: err.message ?? 'Internal error' });
});

app.listen(env.port, () => {
  console.log(`LifeQuest API listening on :${env.port}`);
});
