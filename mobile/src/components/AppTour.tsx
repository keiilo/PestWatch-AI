import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, radius, TOUCH_TARGET } from '@/theme';

/**
 * Mini tutorial para sa bagong user: dumidilim ang screen at isa-isang naha-highlight
 * ang mga pangunahing bahagi ng app, may maikling paliwanag at Next / Skip.
 *
 *   const ref = useTourTarget('scan');   <View ref={ref} collapsable={false}>...</View>
 */

// Pagkakasunod ng tour (laktaw ang wala sa screen, hal. nakatagong chat bubble)
const STEPS = ['scan', 'language', 'notifications', 'help', 'recent', 'tab-history', 'tab-profile', 'chat'] as const;
type StepId = (typeof STEPS)[number];

const TITLE: Record<StepId, string> = {
  scan: 'tour.scanTitle',
  language: 'tour.langTitle',
  notifications: 'tour.notifTitle',
  help: 'tour.helpTitle',
  recent: 'tour.recentTitle',
  'tab-history': 'tour.historyTitle',
  'tab-profile': 'tour.profileTitle',
  chat: 'tour.chatTitle',
};
const BODY: Record<StepId, string> = {
  scan: 'tour.scanBody',
  language: 'tour.langBody',
  notifications: 'tour.notifBody',
  help: 'tour.helpBody',
  recent: 'tour.recentBody',
  'tab-history': 'tour.historyBody',
  'tab-profile': 'tour.profileBody',
  chat: 'tour.chatBody',
};

type Rect = { x: number; y: number; width: number; height: number };
type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };

type TourValue = {
  register: (id: string, node: Measurable | null) => void;
  start: () => void;
};

const TourContext = createContext<TourValue | null>(null);

/** Ibigay sa ref ng bahaging iha-highlight (gamitin ang collapsable={false} sa View) */
export function useTourTarget(id: StepId) {
  const tour = useContext(TourContext);
  const register = tour?.register;
  return useCallback((node: Measurable | null) => register?.(id, node), [register, id]);
}

export function useAppTour() {
  return useContext(TourContext);
}

const PAD = 8; // luwag ng highlight sa paligid ng target
const GAP = 14; // layo ng paliwanag mula sa highlight

export function TourProvider({ children, onFinish }: { children: React.ReactNode; onFinish?: () => void }) {
  const targets = useRef(new Map<string, Measurable>());
  const [steps, setSteps] = useState<{ id: StepId; rect: Rect }[] | null>(null);

  const register = useCallback((id: string, node: Measurable | null) => {
    if (node) {
      targets.current.set(id, node);
    } else {
      targets.current.delete(id);
    }
  }, []);

  // Sukatin ang lahat ng target; isama lang ang nakikita sa screen
  const start = useCallback(() => {
    const measure = (id: StepId) =>
      new Promise<{ id: StepId; rect: Rect } | null>((resolve) => {
        const node = targets.current.get(id);
        if (!node) return resolve(null);
        const timer = setTimeout(() => resolve(null), 500);
        node.measureInWindow((x, y, width, height) => {
          clearTimeout(timer);
          resolve(width > 0 && height > 0 ? { id, rect: { x, y, width, height } } : null);
        });
      });
    Promise.all(STEPS.map(measure)).then((found) => {
      const visible = found.filter((s): s is { id: StepId; rect: Rect } => s !== null);
      if (visible.length > 0) setSteps(visible);
    });
  }, []);

  const finish = useCallback(() => {
    setSteps(null);
    onFinish?.();
  }, [onFinish]);

  const value = useMemo(() => ({ register, start }), [register, start]);

  return (
    <TourContext.Provider value={value}>
      {children}
      {steps ? <TourOverlay steps={steps} onFinish={finish} /> : null}
    </TourContext.Provider>
  );
}

function TourOverlay({ steps, onFinish }: { steps: { id: StepId; rect: Rect }[]; onFinish: () => void }) {
  const styles = useStyles();
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [cardH, setCardH] = useState(0);

  const step = steps[index];
  const r = step.rect;
  const hole = {
    x: Math.max(4, r.x - PAD),
    y: Math.max(4, r.y - PAD),
    w: Math.min(screenW - 8, r.width + PAD * 2),
    h: r.height + PAD * 2,
  };

  // Maayos na paglipat ng highlight mula sa isang bahagi papunta sa susunod
  const x = useSharedValue(hole.x);
  const y = useSharedValue(hole.y);
  const w = useSharedValue(hole.w);
  const h = useSharedValue(hole.h);
  useEffect(() => {
    const cfg = { duration: reduceMotion ? 0 : 380, easing: Easing.out(Easing.cubic) };
    x.value = withTiming(hole.x, cfg);
    y.value = withTiming(hole.y, cfg);
    w.value = withTiming(hole.w, cfg);
    h.value = withTiming(hole.h, cfg);
  }, [hole.x, hole.y, hole.w, hole.h, reduceMotion, x, y, w, h]);

  // Apat na madilim na bahagi sa paligid ng highlight
  const top = useAnimatedStyle(() => ({ top: 0, left: 0, right: 0, height: y.value }));
  const bottom = useAnimatedStyle(() => ({ top: y.value + h.value, left: 0, right: 0, bottom: 0 }));
  const left = useAnimatedStyle(() => ({ top: y.value, left: 0, width: x.value, height: h.value }));
  const right = useAnimatedStyle(() => ({ top: y.value, left: x.value + w.value, right: 0, height: h.value }));
  const ring = useAnimatedStyle(() => ({ top: y.value, left: x.value, width: w.value, height: h.value }));

  // Paliwanag sa ilalim ng highlight; sa itaas kung kulang ang espasyo
  const below = hole.y + hole.h + GAP + cardH < screenH - 24;
  const cardTop = below ? hole.y + hole.h + GAP : Math.max(24, hole.y - GAP - cardH);
  const last = index === steps.length - 1;

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onFinish}>
      <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(250)} style={StyleSheet.absoluteFill}>
        {/* Hinaharangan ang pindot sa likod habang may tour */}
        <Pressable style={StyleSheet.absoluteFill} accessible={false} />
        <Animated.View pointerEvents="none" style={[styles.dim, top]} />
        <Animated.View pointerEvents="none" style={[styles.dim, bottom]} />
        <Animated.View pointerEvents="none" style={[styles.dim, left]} />
        <Animated.View pointerEvents="none" style={[styles.dim, right]} />
        <Animated.View pointerEvents="none" style={[styles.ring, ring]} />

        <Animated.View
          key={step.id}
          entering={reduceMotion ? undefined : FadeInDown.duration(260).delay(120)}
          onLayout={(e) => setCardH(e.nativeEvent.layout.height)}
          style={[styles.card, { top: cardTop }]}
          accessibilityViewIsModal
          accessibilityLiveRegion="polite"
        >
          <Text style={styles.counter}>{t('tour.step', { n: index + 1, total: steps.length })}</Text>
          <Text style={styles.title} accessibilityRole="header">
            {t(TITLE[step.id])}
          </Text>
          <Text style={styles.body}>{t(BODY[step.id])}</Text>

          <View style={styles.actions}>
            {last ? (
              <View />
            ) : (
              <Pressable onPress={onFinish} hitSlop={8} style={styles.skip} accessibilityRole="button">
                <Text style={styles.skipText}>{t('tour.skip')}</Text>
              </Pressable>
            )}
            <View style={styles.dots}>
              {steps.map((s, i) => (
                <View key={s.id} style={[styles.dot, i === index && styles.dotOn]} />
              ))}
            </View>
            <Pressable
              onPress={() => (last ? onFinish() : setIndex((i) => i + 1))}
              style={({ pressed }) => [styles.next, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.nextText}>{last ? t('tour.done') : t('tour.next')}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    dim: { position: 'absolute', backgroundColor: 'rgba(10, 20, 15, 0.72)' },
    ring: {
      position: 'absolute',
      borderRadius: 16,
      borderWidth: 2,
      borderColor: colors.white,
    },
    card: {
      position: 'absolute',
      left: 20,
      right: 20,
      maxWidth: 420,
      alignSelf: 'center',
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 18,
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 12,
    },
    counter: { fontSize: 12, fontWeight: '700', color: colors.accent, letterSpacing: 0.5 },
    title: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 4 },
    body: { fontSize: 15, lineHeight: 22, color: colors.textMuted, marginTop: 6 },
    actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
    skip: { minHeight: TOUCH_TARGET, justifyContent: 'center', paddingRight: 8 },
    skipText: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
    dots: { flexDirection: 'row', gap: 5, flexShrink: 1 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
    dotOn: { width: 16, backgroundColor: colors.accent },
    next: {
      minHeight: TOUCH_TARGET,
      paddingHorizontal: 20,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    nextText: { fontSize: 15, fontWeight: '700', color: colors.white },
    pressed: { opacity: 0.85 },
  })
);
