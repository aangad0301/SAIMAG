import { prisma } from '../db';

// Treat "today" in UTC; in production swap for user's timezone.
function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setUTCHours(0, 0, 0, 0);
  return c;
}

function diffDays(a: Date, b: Date): number {
  const ms = startOfDay(a).getTime() - startOfDay(b).getTime();
  return Math.round(ms / 86_400_000);
}

/**
 * Increment streak when a MAIN quest is completed today.
 * - Same-day completion: no change (already counted today).
 * - Next consecutive day: +1.
 * - Otherwise: reset to 1.
 * Longest streak is preserved separately.
 */
export async function bumpStreakForMainCompletion(userId: string) {
  const now = new Date();
  const existing = await prisma.streak.findUnique({ where: { userId } });

  if (!existing) {
    return prisma.streak.create({
      data: { userId, current: 1, longest: 1, lastCheckIn: now },
    });
  }

  const last = existing.lastCheckIn ?? new Date(0);
  const days = diffDays(now, last);

  let current = existing.current;
  if (days === 0) {
    return existing; // already counted today
  } else if (days === 1) {
    current = existing.current + 1;
  } else {
    current = 1;
  }

  return prisma.streak.update({
    where: { userId },
    data: {
      current,
      longest: Math.max(existing.longest, current),
      lastCheckIn: now,
    },
  });
}
