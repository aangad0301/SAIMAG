import React, { useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuestStore } from '../store/questStore';
import { QuestCard } from '../components/QuestCard';
import { colors, spacing } from '../lib/theme';

export function QuestsScreen() {
  const { quests, loadToday, regenerate, complete, skip, loading } = useQuestStore();
  useEffect(() => { loadToday(); }, [loadToday]);

  const main = quests.filter((q) => q.type === 'MAIN');
  const side = quests.filter((q) => q.type === 'SIDE');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadToday} tintColor={colors.accent} />}
      >
        <View style={styles.headerRow}>
          <Text style={styles.h1}>Today's Quests</Text>
          <Pressable style={styles.regen} onPress={regenerate}>
            <Text style={styles.regenText}>↻ Re-roll</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Main</Text>
        {main.length === 0 && <Text style={styles.muted}>No main quest yet.</Text>}
        {main.map((q) => (
          <QuestCard key={q.id} quest={q as any} onComplete={() => complete(q.id)} onSkip={() => skip(q.id)} />
        ))}

        <Text style={styles.sectionTitle}>Side</Text>
        {side.length === 0 && <Text style={styles.muted}>No side quests yet.</Text>}
        {side.map((q) => (
          <QuestCard key={q.id} quest={q as any} onComplete={() => complete(q.id)} onSkip={() => skip(q.id)} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing(4), gap: spacing(3) },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h1: { color: colors.text, fontSize: 24, fontWeight: '800' },
  regen: { borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  regenText: { color: colors.accent, fontWeight: '700' },
  sectionTitle: { color: colors.subtext, fontSize: 12, fontWeight: '800', letterSpacing: 2, marginTop: spacing(2) },
  muted: { color: colors.subtext, fontSize: 13 },
});
