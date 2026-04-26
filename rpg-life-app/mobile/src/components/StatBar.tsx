import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';
import type { StatKey } from '@lifequest/shared';

interface Props { statKey: StatKey; value: number; max?: number }

const LABELS: Record<StatKey, string> = {
  HEALTH: 'Health',
  INTELLIGENCE: 'Intelligence',
  DISCIPLINE: 'Discipline',
  SOCIAL: 'Social',
};

export function StatBar({ statKey, value, max = 100 }: Props) {
  // Show progress relative to the next 100-point milestone for a sense of motion.
  const segment = Math.max(100, Math.ceil((value + 1) / 100) * 100);
  const pct = Math.min(1, value / segment);
  const tint = colors.stat[statKey];

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>{LABELS[statKey]}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: tint }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  row:  { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.text, fontSize: 13, fontWeight: '600' },
  value: { color: colors.subtext, fontSize: 12, fontVariant: ['tabular-nums'] },
  track: { height: 6, backgroundColor: colors.cardElev, borderRadius: 4, overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 4 },
});
