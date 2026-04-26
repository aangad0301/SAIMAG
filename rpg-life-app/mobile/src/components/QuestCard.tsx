import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';
import type { Quest } from '@lifequest/shared';

interface Props {
  quest: Quest;
  onComplete: () => void;
  onSkip: () => void;
}

export function QuestCard({ quest, onComplete, onSkip }: Props) {
  const done = quest.status === 'COMPLETED';
  const missed = quest.status === 'MISSED';
  const pending = quest.status === 'PENDING';

  return (
    <View style={[styles.card, done && styles.done, missed && styles.missed]}>
      <View style={styles.header}>
        <View style={[styles.badge, quest.type === 'MAIN' ? styles.main : styles.side]}>
          <Text style={styles.badgeText}>{quest.type}</Text>
        </View>
        <Text style={styles.xp}>+{quest.xpReward} XP</Text>
      </View>
      <Text style={styles.title}>{quest.title}</Text>
      {quest.description ? <Text style={styles.desc}>{quest.description}</Text> : null}

      <View style={styles.meta}>
        <Text style={styles.metaText}>Difficulty {'★'.repeat(quest.difficulty)}</Text>
        <Text style={styles.metaText}>{quest.category}</Text>
      </View>

      {pending ? (
        <View style={styles.actions}>
          <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onComplete}>
            <Text style={styles.btnPrimaryText}>Complete</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnGhost]} onPress={onSkip}>
            <Text style={styles.btnGhostText}>Skip</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.statusText}>
          {done ? 'Completed' : 'Missed'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card:   { backgroundColor: colors.card, borderRadius: 14, padding: 16, gap: 8, borderWidth: 1, borderColor: colors.border },
  done:   { opacity: 0.7, borderColor: colors.good },
  missed: { opacity: 0.6, borderColor: colors.bad },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge:  { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  main:   { backgroundColor: colors.accent + '22' },
  side:   { backgroundColor: colors.cardElev },
  badgeText: { color: colors.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  xp:     { color: colors.xp, fontWeight: '700' },
  title:  { color: colors.text, fontSize: 17, fontWeight: '700' },
  desc:   { color: colors.subtext, fontSize: 13 },
  meta:   { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  metaText: { color: colors.subtext, fontSize: 11, letterSpacing: 0.5 },
  actions:  { flexDirection: 'row', gap: 8, marginTop: 8 },
  btn:      { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  btnPrimary: { backgroundColor: colors.accent },
  btnPrimaryText: { color: '#001018', fontWeight: '800' },
  btnGhost: { borderWidth: 1, borderColor: colors.border },
  btnGhostText: { color: colors.subtext, fontWeight: '600' },
  statusText: { color: colors.subtext, fontSize: 12, marginTop: 4 },
});
