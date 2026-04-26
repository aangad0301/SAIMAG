import { create } from 'zustand';
import { api } from '../api/client';
import { useUserStore } from './userStore';
import type { Quest } from '@lifequest/shared';

interface QuestState {
  quests: Quest[];
  brief: string;
  loading: boolean;

  loadToday: () => Promise<void>;
  regenerate: () => Promise<void>;
  complete: (id: string) => Promise<void>;
  skip: (id: string) => Promise<void>;
  loadBrief: () => Promise<void>;
}

export const useQuestStore = create<QuestState>((set, get) => ({
  quests: [],
  brief: '',
  loading: false,

  loadToday: async () => {
    set({ loading: true });
    try {
      const { quests } = await api.get<{ quests: Quest[] }>('/quests/today');
      set({ quests });
    } finally { set({ loading: false }); }
  },

  regenerate: async () => {
    set({ loading: true });
    try {
      const { quests } = await api.post<{ quests: Quest[] }>('/quests/generate');
      set({ quests });
    } finally { set({ loading: false }); }
  },

  complete: async (id) => {
    // Optimistic: mark complete immediately, roll back on error.
    const before = get().quests;
    set({ quests: before.map((q) => q.id === id ? { ...q, status: 'COMPLETED' } : q) });
    try {
      const { result } = await api.post<{ result: any }>(`/quests/${id}/complete`);
      if (result) useUserStore.getState().applyServerResult(result);
    } catch (e) {
      set({ quests: before });
      throw e;
    }
  },

  skip: async (id) => {
    const before = get().quests;
    set({ quests: before.map((q) => q.id === id ? { ...q, status: 'MISSED' } : q) });
    try {
      const { result } = await api.post<{ result: any }>(`/quests/${id}/skip`);
      if (result) useUserStore.getState().applyServerResult(result);
    } catch (e) {
      set({ quests: before });
      throw e;
    }
  },

  loadBrief: async () => {
    try {
      const { brief } = await api.get<{ brief: string }>('/ai/mission-brief');
      set({ brief });
    } catch { /* brief is best-effort */ }
  },
}));
