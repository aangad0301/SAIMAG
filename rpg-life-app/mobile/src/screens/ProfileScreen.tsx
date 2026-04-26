import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '../store/userStore';
import { Avatar } from '../components/Avatar';
import { XPBar } from '../components/XPBar';
import { StatBar } from '../components/StatBar';
import { colors, spacing } from '../lib/theme';
import { STAT_KEYS } from '@lifequest/shared';
import { api } from '../api/client';

export function ProfileScreen() {
  const profile = useUserStore((s) => s.profile);
  const refresh = useUserStore((s) => s.refresh);
  const signOut = useUserStore((s) => s.signOut);
  if (!profile) return null;

  const togglePenalty = async (v: boolean) => {
    try {
      await api.patch('/users/me', { penaltiesEnabled: v });
      await refresh();
    } catch (e: any) { Alert.alert('Save failed', e.message); }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Avatar tier={profile.avatarTier} size={120} />
          <Text style={styles.name}>{profile.displayName}</Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        <View style={styles.card}>
          <XPBar level={profile.level} xp={profile.xp} xpForNext={profile.xpForNext} />
          <Text style={styles.sub}>Lifetime XP: {profile.totalXp}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Stats</Text>
          {STAT_KEYS.map((k) => (
            <StatBar key={k} statKey={k} value={profile.stats[k] ?? 0} />
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Streak</Text>
          <Text style={styles.body}>Current: {profile.streak.current} days</Text>
          <Text style={styles.body}>Longest: {profile.streak.longest} days</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.sectionTitle}>Penalties</Text>
              <Text style={styles.sub}>Lose XP and Discipline on missed quests.</Text>
            </View>
            <Switch
              value={profile.penaltiesEnabled}
              onValueChange={togglePenalty}
              trackColor={{ true: colors.accent, false: colors.cardElev }}
            />
          </View>
        </View>

        <Pressable style={styles.signOut} onPress={signOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing(4), gap: spacing(3) },
  hero: { alignItems: 'center', gap: 4, paddingVertical: spacing(2) },
  name: { color: colors.text, fontSize: 22, fontWeight: '800' },
  email: { color: colors.subtext, fontSize: 12 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: spacing(4), gap: spacing(2), borderWidth: 1, borderColor: colors.border },
  sectionTitle: { color: colors.text, fontSize: 13, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase' },
  body: { color: colors.text, fontSize: 14 },
  sub: { color: colors.subtext, fontSize: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  signOut: { padding: spacing(3), alignItems: 'center', marginTop: spacing(2) },
  signOutText: { color: colors.bad, fontWeight: '700' },
});
