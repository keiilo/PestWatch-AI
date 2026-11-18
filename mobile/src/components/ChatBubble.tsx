import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Animated, Image, PanResponder, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTourTarget } from '@/components/AppTour';
import { MASCOT, MASCOT_RATIO } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, useColors } from '@/theme';

const SIZE = 60;
const MARGIN = 12;
// Taas ng tab bar sa ibaba (para hindi ito matakpan ng bubble)
const TAB_BAR = 84;

// Kasalukuyang puwesto at hangganan habang dina-drag (iisa lang ang bubble sa app)
const drag = {
  current: { x: 0, y: 0 },
  start: { x: 0, y: 0 },
  bounds: { width: 0, height: 0, top: 0, bottom: 0 },
};

// Lumulutang na bubble ng PestWatch Assistant (parang chat head).
// I-drag kahit saan; pagbitaw, didikit sa pinakamalapit na gilid. Pindutin para buksan ang chat.
export function ChatBubble() {
  const styles = useStyles();
  const c = useColors();
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // Iha-highlight ng mini tutorial (bagong user)
  const tourChat = useTourTarget('chat');

  // Hangganan ng screen; ina-update kapag umikot ang phone
  useEffect(() => {
    drag.bounds = { width, height, top: insets.top, bottom: insets.bottom };
  }, [width, height, insets.top, insets.bottom]);

  // Panimulang puwesto: kanang gilid, mga 60% pababa
  const [pos] = useState(() => new Animated.ValueXY({ x: width - SIZE - MARGIN, y: height * 0.6 }));

  useEffect(() => {
    drag.current = { x: width - SIZE - MARGIN, y: height * 0.6 };
    const id = pos.addListener((v) => {
      drag.current = v;
    });
    return () => pos.removeListener(id);
    // Isang beses lang (panimulang puwesto)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos]);

  const [pan] = useState(() =>
    PanResponder.create({
      // Pindot = buksan ang chat; galaw nang kaunti = i-drag
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        drag.start = { ...drag.current };
      },
      onPanResponderMove: (_e, g) => {
        pos.setValue({ x: drag.start.x + g.dx, y: drag.start.y + g.dy });
      },
      onPanResponderRelease: () => {
        const b = drag.bounds;
        const { x, y } = drag.current;
        // Dumikit sa pinakamalapit na gilid, at manatili sa loob ng screen
        const toX = x + SIZE / 2 < b.width / 2 ? MARGIN : b.width - SIZE - MARGIN;
        const minY = b.top + MARGIN;
        const maxY = b.height - b.bottom - TAB_BAR - SIZE - MARGIN;
        const toY = Math.min(Math.max(y, minY), maxY);
        Animated.spring(pos, { toValue: { x: toX, y: toY }, useNativeDriver: false, bounciness: 6 }).start();
      },
    })
  );

  // Nakatago sa mismong chat at sa Scan (para hindi matakpan ang camera button)
  if (pathname.startsWith('/chat') || pathname.startsWith('/scan')) {
    return null;
  }

  return (
    <Animated.View style={[styles.wrap, { transform: pos.getTranslateTransform() }]} {...pan.panHandlers}>
      <Pressable
        ref={tourChat}
        style={({ pressed }) => [styles.bubble, pressed && styles.pressed]}
        onPress={() => router.push('/chat')}
        accessibilityRole="button"
        accessibilityLabel={t('chat.title')}
        accessibilityHint={t('chat.cardBody')}
      >
        {/* Mascot ng PestWatch na may "?" (parang nagtatanong) */}
        <Image source={MASCOT} style={styles.mascot} resizeMode="contain" />
      </Pressable>
      <View style={styles.badge} pointerEvents="none">
        <Ionicons name="help" size={14} color={c.white} />
      </View>
    </Animated.View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: 0, top: 0, zIndex: 50 },
    bubble: {
      width: SIZE,
      height: SIZE,
      borderRadius: SIZE / 2,
      backgroundColor: colors.accentTint,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 3,
      borderColor: colors.accent,
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 8,
    },
    pressed: { opacity: 0.85 },
    mascot: { width: SIZE * 0.62, height: SIZE * 0.62 / MASCOT_RATIO, marginTop: 8 },
    // "?" sa kanang itaas ng bubble
    badge: {
      position: 'absolute',
      top: -4,
      right: -4,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.accent,
      borderWidth: 2,
      borderColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })
);
