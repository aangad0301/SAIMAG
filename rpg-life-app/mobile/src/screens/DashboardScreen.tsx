import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '../store/userStore';
import { useQuestStore } from '../store/questStore';
import { Avatar } from '../components/Avatar';
import { XPBar } from '../components/XPBar';
import { StatBar } from '../components/StatBar';
import { QuestCard } from '../components/QuestCard';
import { colors, spacing } from '../lib/theme';
import { STAT_KEYS } from '@lifequest/shared';

export function DashboardScreen() {
  const profile = useUserStore((s) => s.profile);
  const refresh = useUserStore((s) => s.refresh);
  const { quests, brief, loadToday, loadBrief, complete, skip, loading } = useQuestStore();

  useEffect(() => { loadToday(); loadBrief(); }, [loadToday, loadBrief]);

  if (!profile) {
    return <SafeAreaView style={styles.safe}><Text style={styles.muted}>Loading…</Text></SafeAreaView>;
  }

  const main = quests.find((q) => q.type === 'MAIN');
  const sides = quests.filter((q) => q.type === 'SIDE');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={() => { refresh(); loadToday(); loadBrief(); }} tintColor={colors.accent} />
        }
      >
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Avatar tier={profile.avatarTier} size={88} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name}>{profile.displayName}</Text>
              <Text style={styles.streak}>🔥 {profile.streak.current}-day streak · best {profile.streak.longest}</Text>
            </View>
          </View>
          <XPBar level={profile.level} xp={profile.xp} xpForNext={profile.xpForNext} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Stats</Text>
          {STAT_KEYS.map((k) => (
            <StatBar key={k} statKey={k} value={profile.stats[k] ?? 0} />
          ))}
        </View>

        {brief ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Mission Brief</Text>
            <Text style={styles.brief}>{brief}</Text>
          </View>
        ) : null}

        <View style={{ gap: spacing(3) }}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: spacing(1) }]}>Today's Quests</Text>
          {main && <QuestCard quest={main as any} onComplete={() => complete(main.id)} onSkip={() => skip(main.id)} />}
          {sides.slice(0, 2).map((q) => (
            <QuestCard key={q.id} quest={q as any} onComplete={() => complete(q.id)} onSkip={() => skip(q.id)} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing(4), gap: spacing(4) },
  heroCard: { backgroundColor: colors.card, borderRadius: 16, padding: spacing(4), borderWidth: 1, borderColor: colors.border, gap: spacing(3) },
  heroTop:  { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  name:     { color: colors.text, fontSize: 22, fontWeight: '800' },
  streak:   { color: colors.subtext, fontSize: 12 },
  card:     { backgroundColor: colors.card, borderRadius: 16, padding: spacing(4), borderWidth: 1, borderColor: colors.border, gap: spacing(2) },
  sectionTitle: { color: colors.text, fontSize: 14, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase' },
  brief: { color: colors.subtext, fontSize: 14, lineHeight: 20 },
  muted: { color: colors.subtext, padding: spacing(6), textAlign: 'center' },
});
