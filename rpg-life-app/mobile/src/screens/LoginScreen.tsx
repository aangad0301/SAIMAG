import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '../store/userStore';
import { colors, spacing } from '../lib/theme';

export function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const { signIn, signUp, loading } = useUserStore();

  const submit = async () => {
    try {
      if (mode === 'login') await signIn(email, password);
      else await signUp(email, password, name);
    } catch (e: any) {
      Alert.alert(mode === 'login' ? 'Login failed' : 'Signup failed', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={styles.brand}>LIFEQUEST</Text>
        <Text style={styles.tagline}>Your life, but it's an RPG.</Text>

        <View style={styles.card}>
          {mode === 'signup' && (
            <TextInput
              style={styles.input} placeholder="Display name" placeholderTextColor={colors.subtext}
              value={name} onChangeText={setName} autoCapitalize="words"
            />
          )}
          <TextInput
            style={styles.input} placeholder="Email" placeholderTextColor={colors.subtext}
            value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"
          />
          <TextInput
            style={styles.input} placeholder="Password (min 8)" placeholderTextColor={colors.subtext}
            value={password} onChangeText={setPassword} secureTextEntry
          />
          <Pressable style={styles.btn} onPress={submit} disabled={loading}>
            <Text style={styles.btnText}>{loading ? '…' : mode === 'login' ? 'Enter' : 'Begin'}</Text>
          </Pressable>
          <Pressable onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}>
            <Text style={styles.swap}>
              {mode === 'login' ? 'New here? Create a character' : 'Have an account? Sign in'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  wrap: { flex: 1, padding: spacing(6), justifyContent: 'center', gap: spacing(4) },
  brand: { color: colors.accent, fontSize: 36, fontWeight: '900', letterSpacing: 4, textAlign: 'center' },
  tagline: { color: colors.subtext, textAlign: 'center', marginBottom: spacing(4) },
  card: { backgroundColor: colors.card, padding: spacing(5), borderRadius: 16, gap: spacing(3), borderWidth: 1, borderColor: colors.border },
  input: { backgroundColor: colors.cardElev, color: colors.text, padding: spacing(3), borderRadius: 10 },
  btn: { backgroundColor: colors.accent, padding: spacing(3), borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#001018', fontWeight: '800', letterSpacing: 1 },
  swap: { color: colors.subtext, textAlign: 'center', marginTop: spacing(2) },
});
