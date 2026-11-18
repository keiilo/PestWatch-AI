import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { AppButton } from '@/components/AppButton';
import { AuthBackdrop, AuthTopBar } from '@/components/AuthParts';
import { GoogleLogo } from '@/components/GoogleLogo';
import { MASCOT, MASCOT_RATIO } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles, radius, useColors } from '@/theme';

type Provider = 'google' | 'facebook';
type IconName = React.ComponentProps<typeof Ionicons>['name'];

const PROVIDERS: { id: Provider; name: string; icon: 'logo-google' | 'logo-facebook'; color: string }[] = [
  { id: 'google', name: 'Google', icon: 'logo-google', color: '#DB4437' },
  { id: 'facebook', name: 'Facebook', icon: 'logo-facebook', color: '#1877F2' },
];

const AVATAR = 132;
// Layo ng maliliit na icon mula sa gitna ng mascot
const ORBIT = 104;
const SINE = Easing.inOut(Easing.sin);
const EASE_OUT = Easing.out(Easing.cubic);

// Iisang istilo ng paglitaw: banayad na fade-up, pare-pareho ang bilis at pagitan (walang talbog)
const enter = (step: number) => FadeInDown.delay(250 + step * 80).duration(450).easing(EASE_OUT);

// Malinis na pagpasok ng mascot: fade at bahagyang paglaki (walang talbog)
function softZoom() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.92 }] },
    animations: {
      opacity: withTiming(1, { duration: 450 }),
      transform: [{ scale: withTiming(1, { duration: 600, easing: EASE_OUT }) }],
    },
  };
}

// Mga icon sa paligid ng mascot (nakapuwesto; hindi na umiikot)
const BADGES: { icon: IconName; x: number; y: number; delay: number }[] = [
  { icon: 'leaf', x: -ORBIT, y: -22, delay: 450 },
  { icon: 'bug', x: ORBIT, y: -22, delay: 550 },
  { icon: 'sparkles', x: ORBIT * 0.78, y: 50, delay: 650 },
];

// Unang screen na makikita kapag hindi pa naka-login: Get Started (Register) o Sign in (Login).
export default function WelcomeScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();

  // Mascot: banayad na paglutang (pataas-pababa) pagkatapos pumasok
  const float = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    float.value = withDelay(
      700,
      withRepeat(withSequence(withTiming(-5, { duration: 2200, easing: SINE }), withTiming(0, { duration: 2200, easing: SINE })), -1)
    );
  }, [reduceMotion, float]);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }],
  }));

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
          <View style={styles.hero}>
            {/* Isang mabagal at mapusyaw na pulse sa likod ng mascot */}
            {reduceMotion ? null : <Ripple />}

            {/* Mascot: malinis na fade at bahagyang paglaki */}
            <Animated.View entering={reduceMotion ? undefined : softZoom} style={styles.avatar}>
              <Animated.Image
                source={MASCOT}
                style={[styles.mascot, mascotStyle]}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </Animated.View>

            {/* Mga icon sa paligid ng mascot: isa-isang lumilitaw, may banayad na galaw */}
            {BADGES.map((b, i) => (
              <Badge key={b.icon} {...b} index={i} reduceMotion={reduceMotion} />
            ))}
          </View>

          <Animated.Text entering={enter(1)} style={styles.title} accessibilityRole="header">
            {t('welcome.title')} PestWatch <Text style={styles.titleAccent}>AI</Text>
          </Animated.Text>
          <Animated.Text entering={enter(2)} style={styles.subtitle}>
            {t('welcome.subtitle')}
          </Animated.Text>

          <Animated.View entering={enter(3)}>
            <ShimmerButton reduceMotion={reduceMotion}>
              <AppButton title={t('welcome.getStarted')} onPress={() => router.push('/register')} style={styles.cta} />
            </ShimmerButton>
          </Animated.View>

          <Animated.View entering={enter(4)} style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.dividerText}>{t('welcome.or')}</Text>
            <View style={styles.line} />
          </Animated.View>

          {PROVIDERS.map((p, i) => {
            return (
              <Animated.View key={p.id} entering={enter(5 + i)}>
                <Pressable
                  style={({ pressed }) => [styles.social, pressed && styles.pressed]}
                  onPress={() => socialLogin(p.name)}
                  accessibilityRole="button"
                >
                  {p.id === 'google' ? (
                    <GoogleLogo size={20} />
                  ) : (
                    <Ionicons name={p.icon} size={20} color={p.color} />
                  )}
                  <Text style={styles.socialText}>{t('welcome.continueWith', { provider: p.name })}</Text>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>

        <Animated.View entering={FadeIn.delay(850).duration(400)} style={styles.footer}>
          <Text style={styles.muted}>{t('register.haveAccount')} </Text>
          <Link href="/login" style={styles.link}>
            {t('register.login')}
          </Link>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Isang mabagal at mapusyaw na bilog na lumalaki mula sa mascot at kumukupas
function Ripple() {
  const styles = useStyles();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(900, withRepeat(withTiming(1, { duration: 3600, easing: EASE_OUT }), -1));
  }, [p]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + p.value * 0.45 }],
    opacity: 0.28 * (1 - p.value),
  }));
  return <Animated.View pointerEvents="none" style={[styles.ripple, style]} />;
}

// Maliit na bilog na icon sa tabi ng mascot: lumilitaw, tapos dahan-dahang lumulutang
function Badge({
  icon,
  x,
  y,
  delay,
  index,
  reduceMotion,
}: {
  icon: IconName;
  x: number;
  y: number;
  delay: number;
  index: number;
  reduceMotion: boolean;
}) {
  const styles = useStyles();
  const c = useColors();
  const bob = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    // Iba-ibang bilis bawat icon para hindi sabay-sabay ang galaw
    const duration = 2600 + index * 400;
    bob.value = withDelay(
      delay + 500,
      withRepeat(withSequence(withTiming(-3, { duration, easing: SINE }), withTiming(3, { duration, easing: SINE })), -1, true)
    );
  }, [reduceMotion, delay, index, bob]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x }, { translateY: y + bob.value }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.badgeAnchor, style]}>
      <Animated.View entering={reduceMotion ? undefined : FadeIn.delay(delay).duration(400)} style={styles.badge}>
        <Ionicons name={icon} size={16} color={c.primary} />
      </Animated.View>
    </Animated.View>
  );
}

// Get Started: isang banayad na kislap na dumadaan bawat ilang segundo (walang pulsing glow)
function ShimmerButton({ children, reduceMotion }: { children: React.ReactNode; reduceMotion: boolean }) {
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || width === 0) return;
    sweep.value = withDelay(
      1500,
      withRepeat(withSequence(withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.quad) }), withDelay(5000, withTiming(0, { duration: 0 }))), -1)
    );
  }, [reduceMotion, width, sweep]);

  const shine = useAnimatedStyle(() => ({
    transform: [{ translateX: -80 + sweep.value * (width + 160) }, { skewX: '-20deg' }],
  }));

  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
      <View style={styles.shimmerClip}>
        {children}
        {reduceMotion ? null : <Animated.View pointerEvents="none" style={[styles.shine, shine]} />}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    container: { padding: 24, paddingBottom: 32, flexGrow: 1 },
    main: { flex: 1, justifyContent: 'center', alignItems: 'stretch', paddingVertical: 24 },
    hero: {
      alignSelf: 'center',
      width: AVATAR,
      height: AVATAR,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 12,
      marginBottom: 36,
    },
    ripple: {
      position: 'absolute',
      width: AVATAR,
      height: AVATAR,
      borderRadius: AVATAR / 2,
      borderWidth: 2,
      borderColor: colors.accent,
      backgroundColor: colors.primaryTint,
    },
    avatar: {
      width: AVATAR,
      height: AVATAR,
      borderRadius: AVATAR / 2,
      backgroundColor: colors.accentTint,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    mascot: { height: 104, width: Math.round(104 * MASCOT_RATIO) },
    // Sentro ng ikot (gitna ng mascot); ang badge ay inilalayo gamit ang translate
    badgeAnchor: { position: 'absolute', width: 34, height: 34 },
    badge: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.12,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
      elevation: 4,
    },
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
    shimmerClip: { borderRadius: radius.md, overflow: 'hidden' },
    shine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 60,
      backgroundColor: 'rgba(255,255,255,0.18)',
    },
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
