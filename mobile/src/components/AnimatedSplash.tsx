import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { useLanguage } from '@/i18n/LanguageContext';

// Kapareho ng native splash sa app.json (puting background, splash-icon na 180 ang lapad),
// para walang "talon" pagpalit mula sa native splash papunta sa animation na ito
const SPLASH_ICON = require('../../assets/images/splash-icon.png');
const ICON = 180;
const BACKGROUND = '#FFFFFF';
const GREEN = '#1F4E3A';
const PURPLE = '#7A4FA3';
const MUTED = '#6B7770';

const EASE = Easing.out(Easing.cubic);
const MIN_SHOW_MS = 2100; // gaano katagal ang intro (kasama ang loading bar)

/**
 * Startup animation pagbukas ng app: ang icon ay lumiliit at umaangat, lumalabas ang pangalan
 * at tagline, may loading bar, tapos dahan-dahang naglalaho papunta sa Get Started / Login.
 * Hinihintay din nitong matapos ang `ready` (hal. pag-check ng session) bago maglaho.
 */
export function AnimatedSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [minTimePassed, setMinTimePassed] = useState(false);

  const iconScale = useSharedValue(1);
  const iconY = useSharedValue(0);
  const textIn = useSharedValue(0);
  const tagIn = useSharedValue(0);
  const progress = useSharedValue(0);
  const fadeOut = useSharedValue(1);

  // Simulan ang animation; itago ang native splash kapag nakaguhit na ang screen na ito
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
    const fast = reduceMotion;
    if (!fast) {
      iconScale.value = withDelay(250, withTiming(0.62, { duration: 650, easing: EASE }));
      iconY.value = withDelay(250, withTiming(-46, { duration: 650, easing: EASE }));
      textIn.value = withDelay(650, withTiming(1, { duration: 500, easing: EASE }));
      tagIn.value = withDelay(820, withTiming(1, { duration: 500, easing: EASE }));
      progress.value = withDelay(700, withTiming(1, { duration: MIN_SHOW_MS - 800, easing: Easing.inOut(Easing.quad) }));
    } else {
      iconScale.value = 0.62;
      iconY.value = -46;
      textIn.value = 1;
      tagIn.value = 1;
      progress.value = 1;
    }
    const timer = setTimeout(() => setMinTimePassed(true), fast ? 600 : MIN_SHOW_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion, iconScale, iconY, textIn, tagIn, progress]);

  // Maglaho kapag tapos na ang intro at handa na ang app
  useEffect(() => {
    if (!minTimePassed || !ready) return;
    fadeOut.value = withTiming(0, { duration: reduceMotion ? 200 : 420, easing: EASE }, (finished) => {
      if (finished) runOnJS(onDone)();
    });
  }, [minTimePassed, ready, reduceMotion, fadeOut, onDone]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: iconY.value }, { scale: iconScale.value }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: textIn.value,
    transform: [{ translateY: (1 - textIn.value) * 14 }],
  }));
  const tagStyle = useAnimatedStyle(() => ({
    opacity: tagIn.value,
    transform: [{ translateY: (1 - tagIn.value) * 14 }],
  }));
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const rootStyle = useAnimatedStyle(() => ({
    opacity: fadeOut.value,
    transform: [{ scale: 1 + (1 - fadeOut.value) * 0.04 }],
  }));

  return (
    <Animated.View style={[styles.root, rootStyle]} accessibilityRole="progressbar" accessibilityLabel="PestWatch AI">
      <View style={styles.center}>
        <Animated.Image source={SPLASH_ICON} style={[styles.icon, iconStyle]} resizeMode="contain" />
        <Animated.Text style={[styles.title, titleStyle]}>
          PestWatch <Text style={styles.titleAccent}>AI</Text>
        </Animated.Text>
        <Animated.Text style={[styles.tagline, tagStyle]}>{t('splash.tagline')}</Animated.Text>
      </View>

      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, barStyle]} />
      </View>
    </Animated.View>
  );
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
  center: { alignItems: 'center', justifyContent: 'center' },
  icon: { width: ICON, height: ICON },
  title: {
    position: 'absolute',
    top: ICON / 2 + 20,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: GREEN,
  },
  titleAccent: { color: PURPLE },
  tagline: {
    position: 'absolute',
    top: ICON / 2 + 64,
    fontSize: 15,
    color: MUTED,
    textAlign: 'center',
    width: 280,
  },
  barTrack: {
    position: 'absolute',
    bottom: 72,
    width: 120,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E8F1EA',
    overflow: 'hidden',
  },
  barFill: { height: 4, borderRadius: 2, backgroundColor: GREEN },
});
