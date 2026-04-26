import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../lib/theme';

interface Props {
  level: number;
  xp: number;
  xpForNext: number;
}

export function XPBar({ level, xp, xpForNext }: Props) {
  const pct = xpForNext === 0 ? 0 : Math.min(1, xp / xpForNext);
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.level}>LV {level}</Text>
        <Text style={styles.xp}>{xp} / {xpForNext} XP</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  row:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  level: { color: colors.accent, fontSize: 18, fontWeight: '800', letterSpacing: 1 },
  xp:    { color: colors.subtext, fontSize: 12, fontVariant: ['tabular-nums'] },
  track: { height: 10, backgroundColor: colors.cardElev, borderRadius: 6, overflow: 'hidden' },
  fill:  { height: '100%', backgroundColor: colors.xp },
});
