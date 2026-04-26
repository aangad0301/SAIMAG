import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../api/client';
import { colors, spacing } from '../lib/theme';

interface Achievement {
  code: string; title: string; description: string;
  unlocked: boolean; unlockedAt: string | null;
}

export function AchievementsScreen() {
  const [items, setItems] = useState<Achievement[]>([]);

  useEffect(() => {
    api.get<{ achievements: Achievement[] }>('/achievements')
      .then((r) => setItems(r.achievements))
      .catch(() => {});
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.h1}>Trophies</Text>
        <View style={styles.grid}>
          {items.map((a) => (
            <View key={a.code} style={[styles.tile, a.unlocked ? styles.unlocked : styles.locked]}>
              <Text style={[styles.icon, a.unlocked && { color: colors.xp }]}>★</Text>
              <Text style={[styles.title, !a.unlocked && { color: colors.subtext }]}>{a.title}</Text>
              <Text style={styles.desc}>{a.description}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing(4), gap: spacing(3) },
  h1: { color: colors.text, fontSize: 24, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(3) },
  tile: { width: '47%', backgroundColor: colors.card, borderRadius: 14, padding: spacing(3), gap: 4, borderWidth: 1 },
  unlocked: { borderColor: colors.xp + '88' },
  locked: { borderColor: colors.border, opacity: 0.6 },
  icon: { fontSize: 28, color: colors.subtext },
  title: { color: colors.text, fontSize: 14, fontWeight: '700' },
  desc: { color: colors.subtext, fontSize: 11 },
});
