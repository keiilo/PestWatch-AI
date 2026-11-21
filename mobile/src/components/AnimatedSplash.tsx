import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useLanguage } from '@/i18n/LanguageContext';

// ---------------------------------------------------------------------------------------
// Startup animation (scan-themed): madilim na berde, talong mascot sa gitna, apat na sulok ng
// scanner na nagsasara sa paligid nito, kumikinang na scan line, tapos ang pangalan.
//
// Kapareho ng native splash sa app.json (kulay #0F2A20, mascot.png na 98 ang lapad, nasa gitna),
// kaya walang kislap o "talon" pagpalit mula sa native splash papunta rito.
// ---------------------------------------------------------------------------------------

const MASCOT = require('../../assets/images/mascot.png');
const MASCOT_WIDTH = 98; // = imageWidth ng native splash
const MASCOT_HEIGHT = Math.round((MASCOT_WIDTH * 256) / 179);

const BACKGROUND = '#0F2A20';
const SCAN = '#7CF2A6';
const FRAME = 200;

const EASE = Easing.out(Easing.cubic);
const MIN_SHOW_MS = 2300;

/**
 * Hinihintay din ang `ready` (hal. pag-check ng session) bago maglaho papunta sa Get Started / Login.
 */
export function AnimatedSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [minTimePassed, setMinTimePassed] = useState(false);

  const frame = useSharedValue(reduceMotion ? 1 : 0);
  const scan = useSharedValue(0);
  const text = useSharedValue(reduceMotion ? 1 : 0);
  const fadeOut = useSharedValue(1);

  useEffect(() => {
    // Nakaguhit na ang screen na ito (kapareho ng native splash): itago na ang native splash
    SplashScreen.hideAsync().catch(() => undefined);
    if (!reduceMotion) {
      frame.value = withDelay(200, withTiming(1, { duration: 550, easing: EASE }));
      scan.value = withDelay(
        700,
        withSequence(
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 700, easing: Easing.inOut(Easing.quad) })
        )
      );
      text.value = withDelay(1050, withTiming(1, { duration: 500, easing: EASE }));
    }
    const timer = setTimeout(() => setMinTimePassed(true), reduceMotion ? 500 : MIN_SHOW_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion, frame, scan, text]);

  // Maglaho kapag tapos na ang intro at handa na ang app
  useEffect(() => {
    if (!minTimePassed || !ready) return;
    fadeOut.value = withTiming(0, { duration: reduceMotion ? 200 : 420, easing: EASE }, (finished) => {
      if (finished) runOnJS(onDone)();
    });
  }, [minTimePassed, ready, reduceMotion, fadeOut, onDone]);

  const rootStyle = useAnimatedStyle(() => ({
    opacity: fadeOut.value,
    transform: [{ scale: 1 + (1 - fadeOut.value) * 0.04 }],
  }));
  const lineStyle = useAnimatedStyle(() => ({
    opacity: scan.value > 0.01 ? 1 : 0,
    transform: [{ translateY: 14 + scan.value * (FRAME - 28) }],
  }));
  const textStyle = useAnimatedStyle(() => ({
    opacity: text.value,
    transform: [{ translateY: (1 - text.value) * 12 }],
  }));

  return (
    <Animated.View style={[styles.root, rootStyle]} accessibilityRole="progressbar" accessibilityLabel="PestWatch AI">
      {/* Nasa mismong gitna ng screen ang frame (at ang mascot), gaya ng native splash */}
      <View style={styles.frame}>
        <Animated.Image source={MASCOT} style={styles.mascot} resizeMode="contain" />
        <Corner frame={frame} pos="tl" />
        <Corner frame={frame} pos="tr" />
        <Corner frame={frame} pos="bl" />
        <Corner frame={frame} pos="br" />
        <Animated.View style={[styles.scanLine, lineStyle]} />

        <Animated.View style={[styles.textBlock, textStyle]}>
          <Text style={styles.title}>
            PestWatch <Text style={styles.titleAccent}>AI</Text>
          </Text>
          <Text style={styles.tagline}>{t('splash.tagline')}</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

// Isang sulok ng scanner: galing sa labas, papasok sa puwesto
function Corner({ frame, pos }: { frame: SharedValue<number>; pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const dx = pos === 'tl' || pos === 'bl' ? -1 : 1;
  const dy = pos === 'tl' || pos === 'tr' ? -1 : 1;
  const style = useAnimatedStyle(() => ({
    opacity: frame.value,
    transform: [{ translateX: (1 - frame.value) * dx * 40 }, { translateY: (1 - frame.value) * dy * 40 }],
  }));
  const edge = {
    top: dy < 0 ? 0 : undefined,
    bottom: dy > 0 ? 0 : undefined,
    left: dx < 0 ? 0 : undefined,
    right: dx > 0 ? 0 : undefined,
    borderTopWidth: dy < 0 ? 4 : 0,
    borderBottomWidth: dy > 0 ? 4 : 0,
    borderLeftWidth: dx < 0 ? 4 : 0,
    borderRightWidth: dx > 0 ? 4 : 0,
    borderTopLeftRadius: pos === 'tl' ? 14 : 0,
    borderTopRightRadius: pos === 'tr' ? 14 : 0,
    borderBottomLeftRadius: pos === 'bl' ? 14 : 0,
    borderBottomRightRadius: pos === 'br' ? 14 : 0,
  };
  return <Animated.View style={[styles.corner, edge, style]} />;
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  frame: { width: FRAME, height: FRAME, alignItems: 'center', justifyContent: 'center' },
  mascot: { width: MASCOT_WIDTH, height: MASCOT_HEIGHT },
  corner: { position: 'absolute', width: 42, height: 42, borderColor: SCAN },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 3,
    borderRadius: 2,
    backgroundColor: SCAN,
    shadowColor: SCAN,
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  // Nasa ilalim ng frame, hindi nakakaapekto sa pagkakagitna ng mascot
  textBlock: { position: 'absolute', top: FRAME + 26, width: 300, alignItems: 'center' },
  title: { fontSize: 30, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
  titleAccent: { color: SCAN },
  tagline: { marginTop: 6, fontSize: 14, color: '#A8C7B5', textAlign: 'center' },
});
