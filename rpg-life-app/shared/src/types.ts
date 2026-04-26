export type StatKey = 'HEALTH' | 'INTELLIGENCE' | 'DISCIPLINE' | 'SOCIAL';

export const STAT_KEYS: StatKey[] = ['HEALTH', 'INTELLIGENCE', 'DISCIPLINE', 'SOCIAL'];

export type QuestType = 'MAIN' | 'SIDE';
export type QuestStatus = 'PENDING' | 'COMPLETED' | 'MISSED';
export type GoalCategory = 'FITNESS' | 'STUDY' | 'MINDFULNESS' | 'SOCIAL' | 'CAREER' | 'CREATIVE';

export interface StatRewards {
  HEALTH?: number;
  INTELLIGENCE?: number;
  DISCIPLINE?: number;
  SOCIAL?: number;
}

export interface Quest {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: GoalCategory;
  type: QuestType;
  difficulty: 1 | 2 | 3 | 4 | 5;
  xpReward: number;
  statRewards: StatRewards;
  dueDate: string;          // ISO
  status: QuestStatus;
  completedAt?: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  level: number;
  xp: number;               // XP within the current level (resets at level-up)
  totalXp: number;          // lifetime XP, never decreases
  avatarTier: 1 | 2 | 3 | 4 | 5;
  stats: Record<StatKey, number>;
  streak: { current: number; longest: number; lastCheckIn: string | null };
  goals: { category: GoalCategory; weight: number }[];
  penaltiesEnabled: boolean;
}
