import { create } from 'zustand';
import { api, getToken, setToken } from '../api/client';
import type { UserProfile, StatKey } from '@lifequest/shared';

type Profile = Omit<UserProfile, 'totalXp'> & { totalXp: number; xpForNext: number };

interface UserState {
  token: string | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;

  restoreSession: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;

  // Optimistic local update after a quest completion result.
  applyServerResult: (r: {
    totalXp: number; level: number; xpIntoLevel: number; xpForNext: number;
    avatarTier: number; stats: Record<StatKey, number>;
  }) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  token: null,
  profile: null,
  loading: false,
  error: null,

  restoreSession: async () => {
    const token = await getToken();
    if (!token) return;
    set({ token });
    try { await get().refresh(); } catch { await setToken(null); set({ token: null }); }
  },

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { token } = await api.post<{ token: string }>('/auth/login', { email, password });
      await setToken(token);
      set({ token });
      await get().refresh();
    } catch (e: any) { set({ error: e.message }); throw e; }
    finally { set({ loading: false }); }
  },

  signUp: async (email, password, displayName) => {
    set({ loading: true, error: null });
    try {
      const { token } = await api.post<{ token: string }>('/auth/register', { email, password, displayName });
      await setToken(token);
      set({ token });
      await get().refresh();
    } catch (e: any) { set({ error: e.message }); throw e; }
    finally { set({ loading: false }); }
  },

  signOut: async () => {
    await setToken(null);
    set({ token: null, profile: null });
  },

  refresh: async () => {
    const me = await api.get<any>('/users/me');
    set({
      profile: {
        id: me.id,
        email: me.email,
        displayName: me.displayName,
        level: me.level,
        xp: me.xp,
        xpForNext: me.xpForNext,
        totalXp: me.totalXp,
        avatarTier: me.avatarTier,
        stats: me.stats,
        streak: me.streak,
        goals: me.goals,
        penaltiesEnabled: me.penaltiesEnabled,
      },
    });
  },

  applyServerResult: (r) => {
    const p = get().profile;
    if (!p) return;
    set({
      profile: {
        ...p,
        level: r.level,
        xp: r.xpIntoLevel,
        xpForNext: r.xpForNext,
        totalXp: r.totalXp,
        avatarTier: r.avatarTier as 1 | 2 | 3 | 4 | 5,
        stats: r.stats,
      },
    });
  },
}));
