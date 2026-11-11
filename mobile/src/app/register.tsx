import { Link } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { PasswordChecklist } from '@/components/PasswordChecklist';
import { TextField } from '@/components/TextField';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles } from '@/theme';
import { isStrongPassword, isValidEmail } from '@/validation';

export default function RegisterScreen() {
  const styles = useStyles();
  const { register } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  // true kapag pinindot ang button pero mahina pa ang password: pula ang kulang na rule
  const [pwTried, setPwTried] = useState(false);
  // Lalabas lang ang error kapag pinindot ang Register; mawawala kapag binago ang email.
  const [emailError, setEmailError] = useState<string | null>(null);

  function onEmailChange(value: string) {
    setEmail(value);
    setEmailError(null);
  }

  async function onSubmit() {
    if (!name.trim() || !email.trim() || !password) {
      appAlert(t('common.missing'), t('register.missingMsg'));
      return;
    }
    if (!isValidEmail(email)) {
      setEmailError(t('field.emailInvalid'));
      return;
    }
    if (!isStrongPassword(password)) {
      // Walang pop-up: ang checklist sa ilalim ng password ang nagpapakita ng kulang
      setPwTried(true);
      return;
    }
    if (password !== confirm) {
      appAlert(t('register.mismatchTitle'), t('register.mismatchMsg'));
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
      appAlert(t('register.failed'), errorMessage(e));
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
          <AuthHero title={t('register.title')} subtitle={t('register.subtitle')} />

          <TextField
            label={t('field.fullName')}
            icon="person-outline"
            value={name}
            onChangeText={setName}
            placeholder={t('field.fullNamePh')}
            autoCapitalize="words"
            autoComplete="name"
            hideLabel
            plain
          />

          <TextField
            label={t('field.email')}
            icon="mail-outline"
            value={email}
            onChangeText={onEmailChange}
            placeholder={t('field.emailPh')}
            keyboardType="email-address"
            autoComplete="email"
            error={emailError}
            hideLabel
            plain
          />

          <TextField
            label={t('field.password')}
            icon="lock-closed-outline"
            secure
            value={password}
            onChangeText={setPassword}
            placeholder={t('field.createPasswordPh')}
            autoComplete="new-password"
            hideLabel
            plain
          />
          <PasswordChecklist password={password} showErrors={pwTried} />

          <TextField
            label={t('field.confirm')}
            icon="lock-closed-outline"
            secure
            value={confirm}
            onChangeText={setConfirm}
            placeholder={t('field.confirmPh')}
            autoComplete="new-password"
            hideLabel
            plain
          />

          <AppButton title={t('register.button')} onPress={onSubmit} loading={busy} />

          <OrDivider />
          <SocialButtons onPress={socialLogin} />

          <SafeNote />

          <View style={styles.footer}>
            <Text style={styles.muted}>{t('register.haveAccount')} </Text>
            <Link href="/login" style={styles.link}>
              {t('register.login')}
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
  // paddingVertical: 44px na tap area para sa mga link
  link: { color: colors.accent, fontSize: 14, fontWeight: '600', paddingVertical: 12 },
  muted: { color: colors.textMuted, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: 16 },
}));
