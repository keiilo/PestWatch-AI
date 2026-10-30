import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { Logo } from '@/components/Logo';
import { TextField } from '@/components/TextField';
import { Tip } from '@/components/Tip';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { colors } from '@/theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      Alert.alert('Login failed', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function onForgot() {
    Alert.alert('Forgot password', 'Password reset is not available yet.');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Logo />

          <View style={styles.hero}>
            <View style={styles.heroCircle}>
              <Text style={styles.heroEmoji}>🍆</Text>
            </View>
          </View>

          <Text style={styles.title}>Welcome Back, Farmer!</Text>
          <Text style={styles.subtitle}>Log in to keep your eggplants healthy.</Text>

          <TextField
            label="Email address"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email address"
            keyboardType="email-address"
          />

          <TextField
            label="Password"
            icon="lock-closed-outline"
            secure
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
          />

          <Pressable onPress={onForgot} style={styles.forgot}>
            <Text style={styles.link}>Forgot password?</Text>
          </Pressable>

          <AppButton title="Login" onPress={onSubmit} loading={busy} />

          <View style={styles.footer}>
            <Text style={styles.muted}>Don't have an account? </Text>
            <Link href="/register" style={styles.link}>
              Register
            </Link>
          </View>

          <View style={styles.tip}>
            <Tip text="A little care. Healthier eggplants." />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { padding: 24, flexGrow: 1 },
  hero: { alignItems: 'center', marginTop: 24, marginBottom: 16 },
  heroCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: { fontSize: 64 },
  title: { fontSize: 26, fontWeight: '700', color: colors.primary, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 24 },
  forgot: { alignSelf: 'flex-end', marginBottom: 16 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  tip: { marginTop: 32 },
});