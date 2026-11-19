import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MASCOT, MASCOT_RATIO } from '@/components/Logo';
import { PermissionsStep } from '@/components/PermissionsStep';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// Bawat slide: malaking icon sa gitna at tatlong maliit na lumulutang na icon sa paligid.
const SLIDES: { key: '1' | '2' | '3'; main: IconName | 'mascot'; bubbles: [IconName, IconName, IconName] }[] = [
  { key: '1', main: 'mascot', bubbles: ['camera', 'leaf', 'sparkles'] },
  { key: '2', main: 'shield-checkmark', bubbles: ['flask', 'medkit', 'checkmark-done'] },
  { key: '3', main: 'stats-chart', bubbles: ['time', 'chatbubbles', 'notifications'] },
];

// Ipinapakita lang pagkatapos mag-register: tatlong slide tungkol sa app, tapos sa Home.
export default function OnboardingScreen() {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useLanguage();
  const { finishOnboarding } = useAuth();
  const { width } = useWindowDimensions();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);
  // Pagkatapos ng mga slide (o Skip): hingin muna ang mga permission bago pumunta sa Home
  const [askPermissions, setAskPermissions] = useState(false);
  const last = index === SLIDES.length - 1;

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  function next() {
    if (last) {
      setAskPermissions(true);
      return;
    }
    scrollRef.current?.scrollTo({ x: (index + 1) * width, animated: true });
  }

  if (askPermissions) {
    return (
      <SafeAreaView style={styles.safe}>
        <PermissionsStep onDone={finishOnboarding} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <View style={styles.dots} accessible accessibilityLabel={`${index + 1} / ${SLIDES.length}`}>
          {SLIDES.map((s, i) => (
            <Dot key={s.key} i={i} scrollX={scrollX} width={width} />
          ))}
        </View>
        {last ? null : (
          <Pressable onPress={() => setAskPermissions(true)} hitSlop={12} style={styles.skip} accessibilityRole="button">
            <Text style={styles.skipText}>{t('onb.skip')}</Text>
          </Pressable>
        )}
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={styles.flex}
      >
        {SLIDES.map((s, i) => (
          <View key={s.key} style={[styles.slide, { width }]}>
            <Animated.View entering={FadeInDown.delay(100).duration(500)}>
              <Text style={styles.title} accessibilityRole="header">
                {t(`onb.${s.key}.title`)}
                {'\n'}
                <Text style={styles.titleAccent}>{t(`onb.${s.key}.accent`)}</Text>
              </Text>
            </Animated.View>
            <Animated.Text entering={FadeInDown.delay(220).duration(500)} style={styles.body}>
              {t(`onb.${s.key}.body`)}
            </Animated.Text>
            <Illustration main={s.main} bubbles={s.bubbles} i={i} scrollX={scrollX} width={width} />
          </View>
        ))}
      </Animated.ScrollView>

      <View style={styles.bottom}>
        <Pressable
          onPress={next}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{last ? t('onb.start') : t('onb.next')}</Text>
          <Ionicons name="arrow-forward" size={20} color={colors.white} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// Humahaba ang kasalukuyang tuldok habang nag-i-swipe
function Dot({ i, scrollX, width }: { i: number; scrollX: SharedValue<number>; width: number }) {
  const styles = useStyles();
  const style = useAnimatedStyle(() => {
    const p = scrollX.value / width;
    const active = Math.max(0, 1 - Math.abs(p - i));
    return { width: 10 + active * 22, opacity: 0.35 + active * 0.65 };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

function Illustration({
  main,
  bubbles,
  i,
  scrollX,
  width,
}: {
  main: IconName | 'mascot';
  bubbles: [IconName, IconName, IconName];
  i: number;
  scrollX: SharedValue<number>;
  width: number;
}) {
  const styles = useStyles();
  const colors = useColors();

  // Parallax: bahagyang mas mabagal gumalaw at lumiliit ang larawan kapag iniiwan ang slide
  const parallax = useAnimatedStyle(() => {
    const p = scrollX.value / width - i;
    return {
      transform: [
        { translateX: interpolate(p, [-1, 0, 1], [width * 0.35, 0, -width * 0.35]) },
        { scale: interpolate(p, [-1, 0, 1], [0.8, 1, 0.8], 'clamp') },
      ],
      opacity: interpolate(p, [-1, 0, 1], [0, 1, 0], 'clamp'),
    };
  });

  return (
    <Animated.View style={[styles.art, parallax]}>
      <View style={styles.glow} />
      <View style={styles.circle}>
        {main === 'mascot' ? (
          <Floating delay={0} distance={6}>
            <Animated.Image source={MASCOT} style={styles.mascot} resizeMode="contain" accessibilityIgnoresInvertColors />
          </Floating>
        ) : (
          <Floating delay={0} distance={6}>
            <Ionicons name={main} size={84} color={colors.white} />
          </Floating>
        )}
      </View>
      <Floating delay={200} distance={10} style={[styles.bubble, styles.bubbleTopLeft]}>
        <Ionicons name={bubbles[0]} size={26} color={colors.primary} />
      </Floating>
      <Floating delay={700} distance={8} style={[styles.bubble, styles.bubbleRight]}>
        <Ionicons name={bubbles[1]} size={24} color={colors.primary} />
      </Floating>
      <Floating delay={1200} distance={9} style={[styles.bubble, styles.bubbleBottomLeft]}>
        <Ionicons name={bubbles[2]} size={22} color={colors.primary} />
      </Floating>
    </Animated.View>
  );
}

// Dahan-dahang pag-angat at pagbaba (hihinto kapag naka-on ang Reduce Motion)
function Floating({
  children,
  delay,
  distance,
  style,
}: {
  children: React.ReactNode;
  delay: number;
  distance: number;
  style?: object;
}) {
  const reduceMotion = useReducedMotion();
  const y = useSharedValue(0);
  const started = useRef(false);
  useEffect(() => {
    if (reduceMotion || started.current) return;
    started.current = true;
    const ease = Easing.inOut(Easing.sin);
    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(withTiming(-distance, { duration: 1500, easing: ease }), withTiming(0, { duration: 1500, easing: ease })),
        -1
      )
    );
  }, [reduceMotion, delay, distance, y]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

const CIRCLE = 190;

const useStyles = makeStyles(() =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      minHeight: TOUCH_TARGET,
    },
    dots: { flexDirection: 'row', gap: 6 },
    dot: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
    skip: { minHeight: TOUCH_TARGET, justifyContent: 'center' },
    skipText: { fontSize: 15, fontWeight: '600', color: colors.text },
    slide: { paddingHorizontal: 24, paddingTop: 20 },
    title: { fontSize: 34, fontWeight: '800', color: colors.text, lineHeight: 40 },
    titleAccent: { color: colors.primary },
    body: { fontSize: 15, lineHeight: 22, color: colors.textMuted, marginTop: 14, maxWidth: 340 },
    art: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 300 },
    glow: {
      position: 'absolute',
      width: CIRCLE + 90,
      height: CIRCLE + 90,
      borderRadius: (CIRCLE + 90) / 2,
      backgroundColor: colors.primaryTint,
    },
    circle: {
      width: CIRCLE,
      height: CIRCLE,
      borderRadius: CIRCLE / 2,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 10 },
      elevation: 8,
    },
    mascot: { height: 130, width: Math.round(130 * MASCOT_RATIO) },
    bubble: {
      position: 'absolute',
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.12,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 5,
    },
    bubbleTopLeft: { top: '14%', left: '10%' },
    bubbleRight: { top: '40%', right: '8%' },
    bubbleBottomLeft: { bottom: '14%', left: '16%' },
    bottom: { paddingHorizontal: 24, paddingBottom: 16, paddingTop: 8 },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      minHeight: 56,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
    buttonText: { fontSize: 16, fontWeight: '700', color: colors.white },
  })
);
