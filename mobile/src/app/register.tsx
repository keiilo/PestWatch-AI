import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { Logo } from '@/components/Logo';
import { TextField } from '@/components/TextField';
import { Tip } from '@/components/Tip';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { colors } from '@/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing details', 'Please enter your name, email, and password.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password too short', 'Use at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Passwords do not match', 'Please re-enter your password.');
      return;
    }
    setBusy(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        barangay: '',
        password,
        password_confirmation: confirm,
      });
    } catch (e) {
      Alert.alert('Registration failed', errorMessage(e));
    } finally {
      setBusy(false);
    }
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

          <Text style={styles.title}>Create Your Account</Text>
          <Text style={styles.subtitle}>Join us in protecting your eggplant crops.</Text>

          <TextField
            label="Full Name"
            icon="person-outline"
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            autoCapitalize="words"
          />

          <TextField
            label="Email Address"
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
            placeholder="Create a password"
          />

          <TextField
            label="Confirm Password"
            icon="lock-closed-outline"
            secure
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Confirm your password"
          />

          <AppButton title="Register" onPress={onSubmit} loading={busy} />

          <View style={styles.footer}>
            <Text style={styles.muted}>Already have an account? </Text>
            <Link href="/login" style={styles.link}>
              Login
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
  hero: { alignItems: 'center', marginTop: 16, marginBottom: 12 },
  heroCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: { fontSize: 38 },
  title: { fontSize: 24, fontWeight: '700', color: colors.primary, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 20 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  tip: { marginTop: 24 },
});