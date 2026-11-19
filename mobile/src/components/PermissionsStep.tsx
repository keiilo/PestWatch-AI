import { Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';

import { useLanguage } from '@/i18n/LanguageContext';
import { ensureNotificationPermission } from '@/phoneNotifications';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Status = 'unknown' | 'granted' | 'ask' | 'blocked';
type PermResponse = { granted: boolean; canAskAgain: boolean };

type Item = {
  key: 'camera' | 'photos' | 'location' | 'notif';
  icon: IconName;
  get: () => Promise<PermResponse>;
  request: () => Promise<PermResponse>;
};

// Ang mga permission na kailangan ng app, at kung paano ito tingnan at hingin
const ITEMS: Item[] = [
  { key: 'camera', icon: 'camera', get: Camera.getCameraPermissionsAsync, request: Camera.requestCameraPermissionsAsync },
  {
    key: 'photos',
    icon: 'images',
    get: () => ImagePicker.getMediaLibraryPermissionsAsync(),
    request: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
  },
  {
    key: 'location',
    icon: 'location',
    get: Location.getForegroundPermissionsAsync,
    request: Location.requestForegroundPermissionsAsync,
  },
  {
    key: 'notif',
    icon: 'notifications',
    get: Notifications.getPermissionsAsync,
    // Gamitin ang dati nang function (gumagawa rin ng Android channel)
    request: async () => {
      const granted = await ensureNotificationPermission();
      const now = await Notifications.getPermissionsAsync();
      return { granted, canAskAgain: now.canAskAgain };
    },
  },
];

function toStatus(r: PermResponse): Status {
  return r.granted ? 'granted' : r.canAskAgain ? 'ask' : 'blocked';
}

async function readStatuses(): Promise<Record<string, Status>> {
  const entries = await Promise.all(
    ITEMS.map(async (item) => {
      try {
        return [item.key, toStatus(await item.get())] as const;
      } catch {
        return [item.key, 'ask' as Status] as const;
      }
    })
  );
  return Object.fromEntries(entries);
}

/**
 * Para sa bagong user (pagkatapos ng onboarding): ipinapaliwanag at hinihingi ang mga
 * permission bago gamitin ang app. Opsyonal ang lahat; puwedeng magpatuloy kahit hindi pinayagan.
 */
export function PermissionsStep({ onDone }: { onDone: () => void }) {
  const styles = useStyles();
  const c = useColors();
  const { t } = useLanguage();
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [busy, setBusy] = useState<string | null>(null);

  // Kasalukuyang status ng bawat permission (hindi pa nagtatanong sa user)
  useEffect(() => {
    let alive = true;
    readStatuses().then((next) => {
      if (alive) setStatus(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function allow(item: Item) {
    // Tinanggihan na dati at hindi na puwedeng magtanong: buksan ang Settings ng phone
    if (status[item.key] === 'blocked') {
      Linking.openSettings().catch(() => undefined);
      return;
    }
    setBusy(item.key);
    try {
      const result = await item.request();
      setStatus((s) => ({ ...s, [item.key]: toStatus(result) }));
    } catch {
      // Iwan ang dating status
    } finally {
      setBusy(null);
    }
  }

  async function allowAll() {
    for (const item of ITEMS) {
      if (status[item.key] === 'ask') {
        await allow(item);
      }
    }
  }

  const pending = ITEMS.some((i) => status[i.key] === 'ask');

  return (
    <View style={styles.wrap}>
      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInDown.duration(450).easing(Easing.out(Easing.cubic))} style={styles.headIcon}>
          <Ionicons name="shield-checkmark" size={40} color={c.white} />
        </Animated.View>
        <Animated.Text
          entering={FadeInDown.delay(80).duration(450).easing(Easing.out(Easing.cubic))}
          style={styles.title}
          accessibilityRole="header"
        >
          {t('perm.title')}
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(160).duration(450).easing(Easing.out(Easing.cubic))} style={styles.body}>
          {t('perm.body')}
        </Animated.Text>

        {ITEMS.map((item, i) => {
          const s = status[item.key] ?? 'unknown';
          return (
            <Animated.View
              key={item.key}
              entering={FadeInDown.delay(240 + i * 80).duration(450).easing(Easing.out(Easing.cubic))}
              style={styles.row}
            >
              <View style={styles.rowIcon}>
                <Ionicons name={item.icon} size={22} color={c.primary} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{t(`perm.${item.key}`)}</Text>
                <Text style={styles.rowBody}>{t(`perm.${item.key}Body`)}</Text>
              </View>
              {s === 'unknown' || busy === item.key ? (
                <ActivityIndicator color={c.primary} style={styles.loader} />
              ) : s === 'granted' ? (
                <View style={styles.allowed} accessible accessibilityLabel={t('perm.allowed')}>
                  <Ionicons name="checkmark-circle" size={18} color={c.successText} />
                  <Text style={styles.allowedText}>{t('perm.allowed')}</Text>
                </View>
              ) : (
                <Pressable
                  onPress={() => allow(item)}
                  style={({ pressed }) => [styles.allowBtn, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`${s === 'blocked' ? t('perm.settings') : t('perm.allow')}: ${t(`perm.${item.key}`)}`}
                >
                  <Text style={styles.allowBtnText}>{s === 'blocked' ? t('perm.settings') : t('perm.allow')}</Text>
                </Pressable>
              )}
            </Animated.View>
          );
        })}

        <Text style={styles.note}>{t('perm.note')}</Text>
      </ScrollView>

      <View style={styles.bottom}>
        {pending ? (
          <Pressable onPress={allowAll} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.buttonText}>{t('perm.allowAll')}</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={onDone}
          style={({ pressed }) => [pending ? styles.secondary : styles.button, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={pending ? styles.secondaryText : styles.buttonText}>{pending ? t('perm.later') : t('perm.continue')}</Text>
          {pending ? null : <Ionicons name="arrow-forward" size={20} color={c.white} />}
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { flex: 1 },
    content: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 },
    headIcon: {
      width: 76,
      height: 76,
      borderRadius: 38,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },
    title: { fontSize: 28, fontWeight: '800', color: colors.text, lineHeight: 34 },
    body: { fontSize: 15, lineHeight: 22, color: colors.textMuted, marginTop: 8, marginBottom: 20 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 14,
      marginBottom: 12,
    },
    rowIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowText: { flex: 1 },
    rowTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    rowBody: { fontSize: 13, lineHeight: 18, color: colors.textMuted, marginTop: 2 },
    loader: { width: 80 },
    allowBtn: {
      minHeight: TOUCH_TARGET,
      paddingHorizontal: 14,
      borderRadius: radius.pill,
      borderWidth: 1.5,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    allowBtnText: { fontSize: 14, fontWeight: '700', color: colors.primary },
    allowed: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: TOUCH_TARGET },
    allowedText: { fontSize: 14, fontWeight: '700', color: colors.successText },
    note: { fontSize: 13, lineHeight: 19, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
    bottom: { paddingHorizontal: 24, paddingBottom: 16, paddingTop: 8, gap: 10 },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      minHeight: 56,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
    },
    buttonText: { fontSize: 16, fontWeight: '700', color: colors.white },
    secondary: { minHeight: TOUCH_TARGET + 4, alignItems: 'center', justifyContent: 'center' },
    secondaryText: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
    pressed: { opacity: 0.85 },
  })
);
