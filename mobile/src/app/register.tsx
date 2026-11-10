import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { Logo } from '@/components/Logo';
import { TextField } from '@/components/TextField';
import { Tip } from '@/components/Tip';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors } from '@/theme';
import { isValidEmail } from '@/validation';

export default function RegisterScreen() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  // Lalabas lang ang error kapag pinindot ang Register; mawawala kapag binago ang email.
  const [emailError, setEmailError] = useState<string | null>(null);

  function onEmailChange(value: string) {
    setEmail(value);
    setEmailError(null);
  }

  async function onSubmit() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert(t('common.missing'), t('register.missingMsg'));
      return;
    }
    if (!isValidEmail(email)) {
      setEmailError(t('field.emailInvalid'));
      return;
    }
    if (password.length < 6) {
      Alert.alert(t('register.shortTitle'), t('register.shortMsg'));
      return;
    }
    if (password !== confirm) {
      Alert.alert(t('register.mismatchTitle'), t('register.mismatchMsg'));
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
      Alert.alert(t('register.failed'), errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.container, centered]} keyboardShouldPersistTaps="handled">
          <Logo />

          <View style={styles.hero}>
            <View style={styles.heroCircle}>
              <Text style={styles.heroEmoji}>🍆</Text>
            </View>
          </View>

          <Text style={styles.title}>{t('register.title')}</Text>
          <Text style={styles.subtitle}>{t('register.subtitle')}</Text>

          <TextField
            label={t('field.fullName')}
            icon="person-outline"
            value={name}
            onChangeText={setName}
            placeholder={t('field.fullNamePh')}
            autoCapitalize="words"
          />

          <TextField
            label={t('field.email')}
            icon="mail-outline"
            value={email}
            onChangeText={onEmailChange}
            placeholder={t('field.emailPh')}
            keyboardType="email-address"
            error={emailError}
          />

          <TextField
            label={t('field.password')}
            icon="lock-closed-outline"
            secure
            value={password}
            onChangeText={setPassword}
            placeholder={t('field.createPasswordPh')}
          />

          <TextField
            label={t('field.confirm')}
            icon="lock-closed-outline"
            secure
            value={confirm}
            onChangeText={setConfirm}
            placeholder={t('field.confirmPh')}
          />

          <AppButton title={t('register.button')} onPress={onSubmit} loading={busy} />

          <View style={styles.footer}>
            <Text style={styles.muted}>{t('register.haveAccount')} </Text>
            <Link href="/login" style={styles.link}>
              {t('register.login')}
            </Link>
          </View>

          <View style={styles.tip}>
            <Tip text={t('tip.care')} />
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
  // paddingVertical: 44px na tap area para sa mga link ("Forgot password?", Register/Login)
  link: { color: colors.accent, fontSize: 14, fontWeight: '600', paddingVertical: 12 },
  muted: { color: colors.textMuted, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: 8 },
  tip: { marginTop: 24 },
});