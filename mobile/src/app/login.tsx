import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { AppButton } from '@/components/AppButton';
import {
  AuthBackdrop,
  AuthHero,
  AuthTopBar,
  OrDivider,
  SafeNote,
  SocialButtons,
} from '@/components/AuthParts';
import { TextField } from '@/components/TextField';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles, TOUCH_TARGET, useColors } from '@/theme';
import { getRememberedEmail } from '@/storage';
import { isValidEmail } from '@/validation';

export default function LoginScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { login } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  // Lalabas lang ang error kapag pinindot ang Login; mawawala kapag binago ang field.
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  // Mali ang email o password (galing sa server): pula ang dalawang field, mensahe sa ilalim ng password
  const [credentialsWrong, setCredentialsWrong] = useState(false);

  // "Remember me": punan ang email na tinandaan noong huling login (password ay laging ita-type)
  useEffect(() => {
    getRememberedEmail()
      .then((saved) => {
        if (saved) setEmail((current) => current || saved);
      })
      .catch(() => undefined);
  }, []);

  function onEmailChange(value: string) {
    setEmail(value);
    setEmailError(null);
    setCredentialsWrong(false);
  }

  function onPasswordChange(value: string) {
    setPassword(value);
    setPasswordError(null);
    setCredentialsWrong(false);
  }

  async function onSubmit() {
    // Ipakita ang lahat ng mali nang sabay, sa ilalim ng bawat field
    const nextEmailError = !email.trim()
      ? t('field.emailRequired')
      : !isValidEmail(email)
        ? t('field.emailInvalid')
        : null;
    const nextPasswordError = !password ? t('field.passwordRequired') : null;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setCredentialsWrong(false);
    if (nextEmailError || nextPasswordError) {
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password, remember);
    } catch (e) {
      // Hal. "Mali ang email o password." o walang koneksyon: sa ilalim ng password, hindi modal
      setPasswordError(errorMessage(e));
      setCredentialsWrong(true);
    } finally {
      setBusy(false);
    }
  }

  // Google at Facebook: hindi pa naka-set up (kailangan ng OAuth client ID).
  function socialLogin(provider: 'google' | 'facebook') {
    const name = provider === 'google' ? 'Google' : 'Facebook';
    appAlert(name, t('auth.socialSoon', { provider: name }));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <AuthBackdrop />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.container, centered]} keyboardShouldPersistTaps="handled">
          <AuthTopBar />
          <AuthHero title={t('login.title')} subtitle={t('login.subtitle')} />

          <TextField
            label={t('field.email')}
            icon="mail-outline"
            value={email}
            onChangeText={onEmailChange}
            placeholder={t('field.emailPh')}
            keyboardType="email-address"
            autoComplete="email"
            error={emailError}
            invalid={credentialsWrong}
            hideLabel
            plain
          />

          <TextField
            label={t('field.password')}
            icon="lock-closed-outline"
            secure
            value={password}
            onChangeText={onPasswordChange}
            placeholder={t('field.passwordPh')}
            autoComplete="password"
            error={passwordError}
            hideLabel
            plain
          />

          <View style={styles.optionsRow}>
            <Pressable
              style={styles.remember}
              onPress={() => setRemember((r) => !r)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: remember }}
              accessibilityLabel={t('auth.remember')}
            >
              <View style={[styles.checkbox, remember && styles.checkboxOn]}>
                {remember ? <Ionicons name="checkmark" size={14} color={colors.white} /> : null}
              </View>
              <Text style={styles.rememberText}>{t('auth.remember')}</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/forgot-password')}
              style={styles.forgot}
              accessibilityRole="button"
            >
              <Text style={styles.link}>{t('login.forgot')}</Text>
            </Pressable>
          </View>

          <AppButton title={t('login.button')} onPress={onSubmit} loading={busy} />

          <OrDivider />
          <SocialButtons onPress={socialLogin} />

          <SafeNote />

          <View style={styles.footer}>
            <Text style={styles.muted}>{t('login.noAccount')} </Text>
            <Link href="/register" style={styles.link}>
              {t('login.register')}
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { padding: 24, paddingBottom: 32, flexGrow: 1 },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -4,
    marginBottom: 12,
  },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: TOUCH_TARGET },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  rememberText: { fontSize: 14, color: colors.text },
  forgot: { minHeight: TOUCH_TARGET, justifyContent: 'center' },
  // paddingVertical: 44px na tap area para sa mga link
  link: { color: colors.accent, fontSize: 14, fontWeight: '600', paddingVertical: 12 },
  muted: { color: colors.textMuted, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: 16 },
}));
