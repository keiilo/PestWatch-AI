import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

export default function LoginScreen() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  // Lalabas lang ang error kapag pinindot ang Login; mawawala kapag binago ang email.
  const [emailError, setEmailError] = useState<string | null>(null);

  function onEmailChange(value: string) {
    setEmail(value);
    setEmailError(null);
  }

  async function onSubmit() {
    if (!email.trim() || !password) {
      Alert.alert(t('common.missing'), t('login.missingMsg'));
      return;
    }
    if (!isValidEmail(email)) {
      setEmailError(t('field.emailInvalid'));
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      Alert.alert(t('login.failed'), errorMessage(e));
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

          <Text style={styles.title}>{t('login.title')}</Text>
          <Text style={styles.subtitle}>{t('login.subtitle')}</Text>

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
            placeholder={t('field.passwordPh')}
          />

          <Pressable onPress={() => Alert.alert(t('login.forgot'), t('login.forgotMsg'))} style={styles.forgot}
            accessibilityRole="button"
          >
            <Text style={styles.link}>{t('login.forgot')}</Text>
          </Pressable>

          <AppButton title={t('login.button')} onPress={onSubmit} loading={busy} />

          <View style={styles.footer}>
            <Text style={styles.muted}>{t('login.noAccount')} </Text>
            <Link href="/register" style={styles.link}>
              {t('login.register')}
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
  title: { fontSize: 24, fontWeight: '700', color: colors.primary, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 24 },
  forgot: { alignSelf: 'flex-end', marginBottom: 4 },
  // paddingVertical: 44px na tap area para sa mga link ("Forgot password?", Register/Login)
  link: { color: colors.accent, fontSize: 14, fontWeight: '600', paddingVertical: 12 },
  muted: { color: colors.textMuted, fontSize: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: 8 },
  tip: { marginTop: 32 },
});