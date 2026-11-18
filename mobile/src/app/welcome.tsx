import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  ZoomIn,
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
// Layo ng umiikot na mga icon mula sa gitna ng mascot
const ORBIT = 104;
const SINE = Easing.inOut(Easing.sin);

// Paisa-isang paglitaw mula sa ibaba (ms ang pagitan ng bawat bahagi)
const enter = (step: number) => FadeInDown.delay(350 + step * 110).duration(550).springify().damping(15);

// Unang screen na makikita kapag hindi pa naka-login: Get Started (Register) o Sign in (Login).
export default function WelcomeScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();

  // Mascot: lumulutang (pataas-pababa) at bahagyang gumegewang
  const float = useSharedValue(0);
  const sway = useSharedValue(0);
  // Pag-ikot ng maliliit na icon sa paligid ng mascot (0 -> 1 = isang buong ikot)
  const orbit = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    float.value = withRepeat(withSequence(withTiming(-9, { duration: 1700, easing: SINE }), withTiming(0, { duration: 1700, easing: SINE })), -1);
    sway.value = withDelay(
      900,
      withRepeat(withSequence(withTiming(4, { duration: 2200, easing: SINE }), withTiming(-4, { duration: 2200, easing: SINE })), -1, true)
    );
    orbit.value = withRepeat(withTiming(1, { duration: 14000, easing: Easing.linear }), -1);
  }, [reduceMotion, float, sway, orbit]);

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }, { rotate: `${sway.value}deg` }],
  }));

  // Google at Facebook: hindi pa naka-set up (kailangan ng OAuth client ID), gaya sa Login.
  function socialLogin(name: string) {
    appAlert(name, t('auth.socialSoon', { provider: name }));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <AuthBackdrop />
      {reduceMotion ? null : <Pollen />}
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <AuthTopBar />

        <View style={styles.main}>
          <View style={styles.hero}>
            {/* Sonar: dalawang bilog na lumalaki at kumukupas, salitan */}
            {reduceMotion ? null : (
              <>
                <Ripple delay={0} />
                <Ripple delay={1400} />
              </>
            )}

            {/* Mascot: bumabagsak papasok na may talbog */}
            <Animated.View entering={ZoomIn.delay(80).springify().damping(9).stiffness(120)} style={styles.avatar}>
              <Animated.Image
                source={MASCOT}
                style={[styles.mascot, mascotStyle]}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </Animated.View>

            {/* Mga icon na umiikot sa paligid ng mascot */}
            {reduceMotion ? null : (
              <>
                <OrbitBadge orbit={orbit} offset={0} icon="leaf" delay={500} />
                <OrbitBadge orbit={orbit} offset={1 / 3} icon="bug" delay={650} />
                <OrbitBadge orbit={orbit} offset={2 / 3} icon="sparkles" delay={800} />
              </>
            )}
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
            // Salitang pumapasok mula kaliwa at kanan
            const from = i % 2 === 0 ? FadeInLeft : FadeInRight;
            return (
              <Animated.View key={p.id} entering={from.delay(900 + i * 120).duration(550).springify().damping(16)}>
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

        <Animated.View entering={FadeIn.delay(1250).duration(600)} style={styles.footer}>
          <Text style={styles.muted}>{t('register.haveAccount')} </Text>
          <Link href="/login" style={styles.link}>
            {t('register.login')}
          </Link>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Bilog na lumalaki mula sa mascot at kumukupas (parang sonar)
function Ripple({ delay }: { delay: number }) {
  const styles = useStyles();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2800, easing: Easing.out(Easing.quad) }), -1));
  }, [delay, p]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + p.value * 0.75 }],
    opacity: 0.5 * (1 - p.value),
  }));
  return <Animated.View pointerEvents="none" style={[styles.ripple, style]} />;
}

// Maliit na bilog na icon na umiikot sa elliptical na daan sa paligid ng mascot
function OrbitBadge({ orbit, offset, icon, delay }: { orbit: SharedValue<number>; offset: number; icon: IconName; delay: number }) {
  const styles = useStyles();
  const c = useColors();
  const style = useAnimatedStyle(() => {
    const a = (orbit.value + offset) * Math.PI * 2;
    const y = Math.sin(a) * ORBIT * 0.42;
    return {
      transform: [{ translateX: Math.cos(a) * ORBIT }, { translateY: y }, { scale: 0.85 + 0.15 * Math.sin(a) }],
      // Medyo kumukupas kapag "nasa likod" ng mascot (itaas na bahagi ng ikot)
      opacity: 0.55 + 0.45 * ((Math.sin(a) + 1) / 2),
      zIndex: Math.sin(a) > 0 ? 2 : 0,
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.badgeAnchor, style]}>
      <Animated.View entering={ZoomIn.delay(delay).springify().damping(10)} style={styles.badge}>
        <Ionicons name={icon} size={16} color={c.primary} />
      </Animated.View>
    </Animated.View>
  );
}

// Button na may malambot na glow sa likod at kislap na dumadaan bawat ilang segundo
function ShimmerButton({ children, reduceMotion }: { children: React.ReactNode; reduceMotion: boolean }) {
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const sweep = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || width === 0) return;
    sweep.value = withDelay(
      1400,
      withRepeat(withSequence(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), withDelay(2600, withTiming(0, { duration: 0 }))), -1)
    );
    glow.value = withRepeat(withSequence(withTiming(1, { duration: 1600, easing: SINE }), withTiming(0, { duration: 1600, easing: SINE })), -1);
  }, [reduceMotion, width, sweep, glow]);

  const shine = useAnimatedStyle(() => ({
    transform: [{ translateX: -80 + sweep.value * (width + 160) }, { skewX: '-20deg' }],
  }));
  const halo = useAnimatedStyle(() => ({
    opacity: 0.18 + glow.value * 0.22,
    transform: [{ scaleX: 1 + glow.value * 0.03 }, { scaleY: 1 + glow.value * 0.18 }],
  }));

  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
      {reduceMotion ? null : <Animated.View pointerEvents="none" style={[styles.halo, halo]} />}
      <View style={styles.shimmerClip}>
        {children}
        {reduceMotion ? null : <Animated.View pointerEvents="none" style={[styles.shine, shine]} />}
      </View>
    </View>
  );
}

// Maliliit na "pollen" na dahan-dahang umaangat sa background
const POLLEN = [
  { left: '8%', size: 8, duration: 9000, delay: 0 },
  { left: '22%', size: 5, duration: 11000, delay: 2500 },
  { left: '40%', size: 7, duration: 10000, delay: 5000 },
  { left: '63%', size: 6, duration: 12000, delay: 1200 },
  { left: '78%', size: 9, duration: 9500, delay: 3800 },
  { left: '91%', size: 5, duration: 10500, delay: 6500 },
] as const;

function Pollen() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {POLLEN.map((p, i) => (
        <PollenDot key={i} {...p} />
      ))}
    </View>
  );
}

function PollenDot({ left, size, duration, delay }: (typeof POLLEN)[number]) {
  const styles = useStyles();
  const [height, setHeight] = useState(0);
  const p = useSharedValue(0);
  useEffect(() => {
    if (height === 0) return;
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1));
  }, [height, delay, duration, p]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: height - p.value * (height + 40) }, { translateX: Math.sin(p.value * Math.PI * 4) * 12 }],
    // Lumilitaw at kumukupas sa simula at dulo ng pag-angat
    opacity: Math.sin(p.value * Math.PI) * 0.55,
  }));
  return (
    <View style={[StyleSheet.absoluteFill, { left }]} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <Animated.View style={[styles.pollen, { width: size, height: size, borderRadius: size / 2 }, style]} />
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
    // Glow sa likod ng Get Started
    halo: {
      position: 'absolute',
      left: 8,
      right: 8,
      top: 6,
      bottom: -6,
      borderRadius: radius.md,
      backgroundColor: colors.primary,
    },
    shimmerClip: { borderRadius: radius.md, overflow: 'hidden' },
    shine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 60,
      backgroundColor: 'rgba(255,255,255,0.28)',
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
    pollen: { backgroundColor: colors.accent },
  })
);
