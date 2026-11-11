import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { AppButton } from '@/components/AppButton';
import { AuthBackdrop, AuthTopBar } from '@/components/AuthParts';
import { MASCOT, MASCOT_RATIO } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles } from '@/theme';

type Provider = 'google' | 'facebook';

const PROVIDERS: { id: Provider; name: string; icon: 'logo-google' | 'logo-facebook'; color: string }[] = [
  { id: 'google', name: 'Google', icon: 'logo-google', color: '#DB4437' },
  { id: 'facebook', name: 'Facebook', icon: 'logo-facebook', color: '#1877F2' },
];

// Paisa-isang paglitaw mula sa ibaba (ms ang pagitan ng bawat bahagi)
const enter = (step: number) => FadeInDown.delay(150 + step * 110).duration(500).springify().damping(16);

// Unang screen na makikita kapag hindi pa naka-login: Get Started (Register) o Sign in (Login).
export default function WelcomeScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();

  // Dahan-dahang pag-angat at pagbaba ng mascot, at pag-pulso ng bilog sa likod nito
  const float = useSharedValue(0);
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) return;
    const ease = Easing.inOut(Easing.sin);
    float.value = withRepeat(withSequence(withTiming(-8, { duration: 1600, easing: ease }), withTiming(0, { duration: 1600, easing: ease })), -1);
    pulse.value = withRepeat(withSequence(withTiming(1.12, { duration: 1600, easing: ease }), withTiming(1, { duration: 1600, easing: ease })), -1);
  }, [reduceMotion, float, pulse]);
  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }], opacity: 2.2 - pulse.value * 1.6 }));

  // Google at Facebook: hindi pa naka-set up (kailangan ng OAuth client ID), gaya sa Login.
  function socialLogin(name: string) {
    appAlert(name, t('auth.socialSoon', { provider: name }));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <AuthBackdrop />
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <AuthTopBar />

        <View style={styles.main}>
          <Animated.View entering={ZoomIn.duration(600).springify().damping(12)} style={styles.avatarWrap}>
            <Animated.View style={[styles.ring, pulseStyle]} />
            <View style={styles.avatar}>
              <Animated.Image
                source={MASCOT}
                style={[styles.mascot, floatStyle]}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </View>
          </Animated.View>

          <Animated.Text entering={enter(1)} style={styles.title} accessibilityRole="header">
            {t('welcome.title')} PestWatch <Text style={styles.titleAccent}>AI</Text>
          </Animated.Text>
          <Animated.Text entering={enter(2)} style={styles.subtitle}>
            {t('welcome.subtitle')}
          </Animated.Text>

          <Animated.View entering={enter(3)}>
            <AppButton title={t('welcome.getStarted')} onPress={() => router.push('/register')} style={styles.cta} />
          </Animated.View>

          <Animated.View entering={enter(4)} style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.dividerText}>{t('welcome.or')}</Text>
            <View style={styles.line} />
          </Animated.View>

          {PROVIDERS.map((p, i) => (
            <Animated.View key={p.id} entering={enter(5 + i)}>
              <Pressable
                style={({ pressed }) => [styles.social, pressed && styles.pressed]}
                onPress={() => socialLogin(p.name)}
                accessibilityRole="button"
              >
                <Ionicons name={p.icon} size={20} color={p.color} />
                <Text style={styles.socialText}>{t('welcome.continueWith', { provider: p.name })}</Text>
              </Pressable>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={enter(7)} style={styles.footer}>
          <Text style={styles.muted}>{t('register.haveAccount')} </Text>
          <Link href="/login" style={styles.link}>
            {t('register.login')}
          </Link>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const AVATAR = 132;

const useStyles = makeStyles(() =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    container: { padding: 24, paddingBottom: 32, flexGrow: 1 },
    main: { flex: 1, justifyContent: 'center', alignItems: 'stretch', paddingVertical: 24 },
    avatarWrap: {
      alignSelf: 'center',
      width: AVATAR,
      height: AVATAR,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    },
    // Bilog na pumupulso sa likod ng mascot
    ring: {
      position: 'absolute',
      width: AVATAR,
      height: AVATAR,
      borderRadius: AVATAR / 2,
      backgroundColor: colors.primaryTint,
    },
    avatar: {
      width: AVATAR,
      height: AVATAR,
      borderRadius: AVATAR / 2,
      backgroundColor: colors.accentTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mascot: { height: 104, width: Math.round(104 * MASCOT_RATIO) },
    title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', lineHeight: 34 },
    titleAccent: { color: colors.accent },
    subtitle: {
      fontSize: 15,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 22,
      marginTop: 10,
      marginBottom: 28,
      paddingHorizontal: 12,
    },
    cta: { alignSelf: 'stretch' },
    divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
    line: { flex: 1, height: 1, backgroundColor: colors.border },
    dividerText: { fontSize: 13, color: colors.textMuted },
    social: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      minHeight: 52,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    socialText: { fontSize: 15, fontWeight: '600', color: colors.text },
    pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
    footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
    muted: { color: colors.textMuted, fontSize: 14 },
    // paddingVertical: 44px na tap area para sa link
    link: { color: colors.accent, fontSize: 14, fontWeight: '600', paddingVertical: 12 },
  })
);
