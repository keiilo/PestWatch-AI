import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { usePathname, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, AppState, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppNotification, LOOK, useNotificationMessage } from '@/components/NotificationSheet';
import { ensureNotificationPermission, showPhoneNotification } from '@/phoneNotifications';
import { isPushActive } from '@/pushNotifications';
import { colors, makeStyles, radius, useColors } from '@/theme';

// Gaano kadalas titingnan ang bagong notification, at gaano katagal ipapakita ang pop-up
const POLL_MS = 15000;
const SHOW_MS = 5000;

// Pop-up sa itaas ng screen kapag may BAGONG notification (hal. "Handa na ang resulta ng scan").
// Hindi ipinapakita ang mga lumang notification pagbukas ng app.
export function NotificationToast() {
  const styles = useStyles();
  const c = useColors();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const message = useNotificationMessage();

  const [toast, setToast] = useState<AppNotification | null>(null);
  // Ang pinakabagong notification na nakita na (para mga bago lang ang i-pop up)
  const lastSeenId = useRef<string | null | undefined>(undefined);
  // Isang beses lang ginagawa ang animation value
  const [slide] = useState(() => new Animated.Value(-160));
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }
    Animated.timing(slide, { toValue: -160, duration: 220, useNativeDriver: true }).start(() => setToast(null));
  }, [slide]);

  const show = useCallback(
    (n: AppNotification) => {
      setToast(n);
      slide.setValue(-160);
      Animated.spring(slide, { toValue: 0, useNativeDriver: true, bounciness: 6 }).start();
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
      }
      hideTimer.current = setTimeout(hide, SHOW_MS);
    },
    [hide, slide]
  );

  const check = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      const newest: AppNotification | undefined = res.data.data.items[0];
      if (lastSeenId.current === undefined) {
        // Unang tingin: tandaan lang, huwag ipakita ang luma
        lastSeenId.current = newest?.id ?? null;
        return;
      }
      if (newest && newest.id !== lastSeenId.current && !newest.read) {
        lastSeenId.current = newest.id;
        // Bukas ang app: ipakita agad dito (hindi na hihintayin ang push, na puwedeng
        // matagalan). Hindi bukas at naka-register sa push: ang push na ang banner (iwas doble)
        if (isPushActive() && AppState.currentState !== 'active') {
          return;
        }
        // Notification ng mismong phone; kapag walang permission, ang pop-up sa loob ng app na lang
        const { title, body } = message(newest);
        const shown = await showPhoneNotification(title, body, {
          notification_id: newest.id,
          scan_id: newest.data.scan_id ?? null,
        });
        if (!shown) {
          show(newest);
        }
      }
    } catch {
      // Tahimik lang kapag walang koneksyon
    }
  }, [show, message]);

  // Tumingin kada POLL_MS at tuwing lilipat ng screen (hal. pagkatapos ng scan)
  useEffect(() => {
    Promise.resolve().then(check);
    const timer = setInterval(check, POLL_MS);
    return () => clearInterval(timer);
  }, [check, pathname]);

  // Humingi ng permission pagka-login (isang beses lang lalabas ang tanong ng phone)
  useEffect(() => {
    ensureNotificationPermission();
  }, []);

  // Pinindot ang notification sa phone: buksan ang resulta ng scan at markahang nabasa
  const response = Notifications.useLastNotificationResponse();
  const handledResponse = useRef<string | null>(null);
  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = response.notification.request.identifier;
    if (handledResponse.current === id) return;
    handledResponse.current = id;
    const data = response.notification.request.content.data as { notification_id?: string; scan_id?: number | null };
    if (data?.notification_id) {
      api.patch(`/notifications/${data.notification_id}/read`).catch(() => undefined);
    }
    if (data?.scan_id) {
      router.push({ pathname: '/result', params: { id: String(data.scan_id) } });
    }
  }, [response, router]);

  useEffect(
    () => () => {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
      }
    },
    []
  );

  // I-swipe pataas para isara (isang beses lang ginagawa)
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 6,
      onPanResponderMove: (_e, g) => {
        if (g.dy < 0) slide.setValue(g.dy);
      },
      onPanResponderRelease: (_e, g) => {
        if (g.dy < -30) {
          Animated.timing(slide, { toValue: -160, duration: 180, useNativeDriver: true }).start(() => setToast(null));
        } else {
          Animated.spring(slide, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  );

  if (!toast) {
    return null;
  }

  const look = LOOK[toast.type] ?? { icon: 'notifications' as const, tone: 'purple' as const };
  const { title, body } = message(toast);
  const tone =
    look.tone === 'red'
      ? { bg: c.dangerBg, fg: c.dangerText }
      : look.tone === 'green'
        ? { bg: c.primaryTint, fg: c.primary }
        : { bg: c.accentTint, fg: c.accent };

  function open() {
    if (!toast) return;
    api.patch(`/notifications/${toast.id}/read`).catch(() => undefined);
    hide();
    if (toast.data.scan_id) {
      router.push({ pathname: '/result', params: { id: String(toast.data.scan_id) } });
    }
  }

  return (
    <Animated.View
      style={[styles.wrap, { top: insets.top + 8, transform: [{ translateY: slide }] }]}
      {...pan.panHandlers}
      accessibilityLiveRegion="polite"
    >
      <Pressable style={styles.card} onPress={open} accessibilityRole="alert" accessibilityLabel={`${title}. ${body}`}>
        <View style={[styles.icon, { backgroundColor: tone.bg }]}>
          <Ionicons name={look.icon} size={20} color={tone.fg} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {body ? (
            <Text style={styles.text} numberOfLines={2}>
              {body}
            </Text>
          ) : null}
        </View>
        <Pressable onPress={hide} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
          <Ionicons name="close" size={18} color={c.textMuted} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: 12, right: 12, zIndex: 100, alignItems: 'center' },
    card: {
      width: '100%',
      maxWidth: 460,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOpacity: 0.18,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
      elevation: 10,
    },
    icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    body: { flex: 1 },
    title: { fontSize: 15, fontWeight: '700', color: colors.text },
    text: { fontSize: 13, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
  })
);
