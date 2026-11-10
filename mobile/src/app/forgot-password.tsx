import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { AuthBackdrop, AuthHero } from '@/components/AuthParts';
import { Callout } from '@/components/Callout';
import { TextField } from '@/components/TextField';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles, TOUCH_TARGET, useColors } from '@/theme';
import { isValidEmail } from '@/validation';

// Dalawang hakbang: (1) email → ipadala ang code, (2) code + bagong password → palitan.
export default function ForgotPasswordScreen() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { t } = useLanguage();
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  function goBack() {
    if (step === 'reset') {
      setStep('email');
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/login');
    }
  }

  async function sendCode() {
    if (!isValidEmail(email)) {
      setEmailError(t('field.emailInvalid'));
      return;
    }
    setBusy(true);
    try {
      await api.post('/forgot-password', { email: email.trim() });
      setCode('');
      setStep('reset');
    } catch (e) {
      Alert.alert(t('forgot.failed'), errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!/^\d{6}$/.test(code.trim())) {
      Alert.alert(t('common.missing'), t('forgot.codeMissing'));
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
      await api.post('/reset-password', {
        email: email.trim(),
        code: code.trim(),
        password,
        password_confirmation: confirm,
      });
      Alert.alert(t('forgot.doneTitle'), t('forgot.doneBody'), [
        { text: 'OK', onPress: () => router.replace('/login') },
      ]);
    } catch (e) {
      Alert.alert(t('forgot.failed'), errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <AuthBackdrop />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.container, centered]} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={goBack}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>

          <AuthHero title={t('login.forgot')} subtitle={t('forgot.subtitle')} />

          {step === 'email' ? (
            <>
              <TextField
                label={t('field.email')}
                icon="mail-outline"
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  setEmailError(null);
                }}
                placeholder={t('field.emailPh')}
                keyboardType="email-address"
                autoComplete="email"
                error={emailError}
                hideLabel
                plain
              />
              <AppButton title={t('forgot.send')} onPress={sendCode} loading={busy} />
            </>
          ) : (
            <>
              <Callout tone="success" icon="mail-unread-outline" text={t('forgot.codeSent', { email: email.trim() })} />
              <View style={styles.gap} />

              <TextField
                label={t('forgot.code')}
                icon="keypad-outline"
                value={code}
                onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
                placeholder={t('forgot.codePh')}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                maxLength={6}
                hideLabel
                plain
              />
              <TextField
                label={t('forgot.newPassword')}
                icon="lock-closed-outline"
                secure
                value={password}
                onChangeText={setPassword}
                placeholder={t('forgot.newPasswordPh')}
                autoComplete="new-password"
                hideLabel
                plain
              />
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

              <AppButton title={t('forgot.reset')} onPress={resetPassword} loading={busy} />

              <Pressable
                onPress={sendCode}
                disabled={busy}
                style={styles.resend}
                accessibilityRole="button"
              >
                <Text style={styles.link}>{t('forgot.resend')}</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { padding: 24, paddingBottom: 32, flexGrow: 1 },
  back: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  gap: { height: 16 },
  resend: { alignSelf: 'center', minHeight: TOUCH_TARGET, justifyContent: 'center', marginTop: 8 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '600' },
}));
