import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { api } from '@/api';
import { useLanguage } from '@/i18n/LanguageContext';
import { formatRelative, pestLabel } from '@/labels';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export type AppNotification = {
  id: string;
  type: string;
  data: { scan_id?: number; pest?: string | null; confidence?: number | null };
  read: boolean;
  created_at: string;
};

// Icon at kulay ng bawat uri ng notification
export const LOOK: Record<string, { icon: IconName; tone: 'green' | 'red' | 'purple' }> = {
  welcome: { icon: 'leaf', tone: 'green' },
  scan_ready: { icon: 'scan', tone: 'purple' },
  high_severity: { icon: 'warning', tone: 'red' },
  recommendations_saved: { icon: 'bookmark', tone: 'green' },
  password_changed: { icon: 'key', tone: 'purple' },
};

// Ang mensahe ay ginagawa dito para sumunod sa napiling wika.
export function useNotificationMessage() {
  const { t } = useLanguage();
  return (n: AppNotification) => {
    const pest = n.data.pest ? pestLabel(n.data.pest) : '';
    const titleKey = `notif.${n.type}.title`;
    const title = t(titleKey) === titleKey ? t('home.notifTitle') : t(titleKey);
    let body = '';
    if (n.type === 'scan_ready') {
      body = pest ? t('notif.scan_ready.body', { pest }) : t('notif.scan_ready.bodyNone');
    } else {
      const bodyKey = `notif.${n.type}.body`;
      body = t(bodyKey) === bodyKey ? '' : t(bodyKey, { pest: pest || t('part.default') });
    }
    return { title, body };
  };
}

type Props = {
  visible: boolean;
  onClose: () => void;
  // Para ma-update ang bilang sa 🔔 pagkasara
  onUnreadChange?: (count: number) => void;
};

export function NotificationSheet({ visible, onClose, onUnreadChange }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const { t } = useLanguage();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const message = useNotificationMessage();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  // Kinukuha ulit tuwing bubuksan; nananatili ang dating laman habang naglo-load
  const load = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setItems(res.data.data.items);
      setUnread(res.data.data.unread_count);
      onUnreadChange?.(res.data.data.unread_count);
    } catch {
      // Iiwan ang dating laman kapag may error
    } finally {
      setLoading(false);
    }
  }, [onUnreadChange]);

  // Kinukuha ulit tuwing bubuksan (pagkatapos ng render)
  useEffect(() => {
    if (visible) {
      Promise.resolve().then(load);
    }
  }, [visible, load]);

  async function open(n: AppNotification) {
    if (!n.read) {
      setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      setUnread((c) => Math.max(0, c - 1));
      onUnreadChange?.(Math.max(0, unread - 1));
      api.patch(`/notifications/${n.id}/read`).catch(() => undefined);
    }
    if (n.data.scan_id) {
      onClose();
      router.push({ pathname: '/result', params: { id: String(n.data.scan_id) } });
    }
  }

  // Burahin ang isang notification (agad mawawala sa listahan)
  function remove(n: AppNotification) {
    setItems((list) => list.filter((x) => x.id !== n.id));
    if (!n.read) {
      setUnread((c) => Math.max(0, c - 1));
      onUnreadChange?.(Math.max(0, unread - 1));
    }
    api.delete(`/notifications/${n.id}`).catch(() => undefined);
  }

  // Burahin lahat (pagkatapos kumpirmahin sa loob ng listahan)
  function clearAll() {
    setConfirmClear(false);
    setItems([]);
    setUnread(0);
    onUnreadChange?.(0);
    api.delete('/notifications').catch(() => undefined);
  }

  async function markAll() {
    setItems((list) => list.map((x) => ({ ...x, read: true })));
    setUnread(0);
    onUnreadChange?.(0);
    api.post('/notifications/read-all').catch(() => undefined);
  }

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('common.cancel')} />
      {/* Dropdown sa itaas, sa ilalim ng 🔔 */}
      <View style={[styles.sheet, { top: insets.top + 64 }]}>
        <View style={styles.caret} />
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            {t('home.notifTitle')}
          </Text>
          {unread > 0 ? (
            <Pressable onPress={markAll} style={styles.markAll} accessibilityRole="button">
              <Text style={styles.markAllText}>{t('notif.markAll')}</Text>
            </Pressable>
          ) : null}
          {items.length > 0 ? (
            <Pressable
              onPress={() => setConfirmClear(true)}
              style={styles.markAll}
              accessibilityRole="button"
            >
              <Text style={styles.clearText}>{t('notif.clearAll')}</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={onClose}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel={t('common.cancel')}
          >
            <Ionicons name="close" size={22} color={colors.text} />
          </Pressable>
        </View>

        {/* Kumpirmasyon bago burahin lahat (nasa loob ng listahan, hindi hiwalay na pop-up) */}
        {confirmClear && items.length > 0 ? (
          <View style={styles.confirm} accessibilityLiveRegion="polite">
            <Text style={styles.confirmText}>{t('notif.clearConfirm')}</Text>
            <View style={styles.confirmButtons}>
              <Pressable
                style={[styles.confirmButton, styles.confirmCancel]}
                onPress={() => setConfirmClear(false)}
                accessibilityRole="button"
              >
                <Text style={styles.confirmCancelText}>{t('common.cancel')}</Text>
              </Pressable>
              <Pressable
                style={[styles.confirmButton, styles.confirmDelete]}
                onPress={clearAll}
                accessibilityRole="button"
              >
                <Text style={styles.confirmDeleteText}>{t('hist.delete')}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {loading && items.length === 0 ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : items.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="notifications-off-outline" size={28} color={colors.primary} />
            </View>
            <Text style={styles.emptyText}>{t('home.notifBody')}</Text>
          </View>
        ) : (
          <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
            {items.map((n) => {
              const look = LOOK[n.type] ?? { icon: 'notifications' as IconName, tone: 'purple' as const };
              const { title, body } = message(n);
              const tone =
                look.tone === 'red'
                  ? { bg: colors.dangerBg, fg: colors.dangerText }
                  : look.tone === 'green'
                    ? { bg: colors.primaryTint, fg: colors.primary }
                    : { bg: colors.accentTint, fg: colors.accent };

              return (
                <Pressable
                  key={n.id}
                  style={({ pressed }) => [styles.item, !n.read && styles.itemUnread, pressed && styles.pressed]}
                  onPress={() => open(n)}
                  accessibilityRole="button"
                  accessibilityLabel={`${title}. ${body}`}
                  accessibilityState={{ selected: !n.read }}
                >
                  <View style={[styles.icon, { backgroundColor: tone.bg }]}>
                    <Ionicons name={look.icon} size={20} color={tone.fg} />
                  </View>
                  <View style={styles.body}>
                    <Text style={[styles.itemTitle, !n.read && styles.itemTitleUnread]}>{title}</Text>
                    {body ? <Text style={styles.itemText}>{body}</Text> : null}
                    <Text style={styles.time}>{formatRelative(n.created_at)}</Text>
                  </View>
                  <View style={styles.side}>
                    {!n.read ? <View style={styles.dot} /> : null}
                    <Pressable
                      onPress={() => remove(n)}
                      style={styles.trash}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel={`${t('hist.delete')}: ${title}`}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.dangerText} />
                    </Pressable>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    position: 'absolute',
    left: 12,
    right: 12,
    maxHeight: '70%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: colors.background,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  // Maliit na tulis na nakaturo sa 🔔 (kanang itaas)
  caret: {
    position: 'absolute',
    top: -7,
    right: 74,
    width: 14,
    height: 14,
    backgroundColor: colors.background,
    borderLeftWidth: 1,
    borderTopWidth: 1,
    borderColor: colors.border,
    transform: [{ rotate: '45deg' }],
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  markAll: { minHeight: TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: 6 },
  markAllText: { fontSize: 13, fontWeight: '600', color: colors.accent },
  close: { width: TOUCH_TARGET, height: TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  loader: { marginVertical: 40 },
  list: { flexGrow: 0 },
  listContent: { gap: 8, paddingBottom: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemUnread: { borderColor: colors.accent, backgroundColor: colors.accentTint },
  pressed: { opacity: 0.8 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  itemTitleUnread: { fontWeight: '800' },
  itemText: { fontSize: 13, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
  time: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  side: { alignItems: 'center', gap: 4, alignSelf: 'stretch', justifyContent: 'space-between' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent, marginTop: 6 },
  trash: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontSize: 13, fontWeight: '600', color: colors.dangerText },
  confirm: {
    backgroundColor: colors.dangerBg,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 10,
    gap: 10,
  },
  confirmText: { fontSize: 14, fontWeight: '600', color: colors.dangerText, textAlign: 'center' },
  confirmButtons: { flexDirection: 'row', gap: 8 },
  confirmButton: {
    flex: 1,
    minHeight: TOUCH_TARGET,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  confirmCancelText: { fontSize: 14, fontWeight: '700', color: colors.text },
  confirmDelete: { backgroundColor: colors.dangerText },
  confirmDeleteText: { fontSize: 14, fontWeight: '700', color: colors.white },
  empty: { alignItems: 'center', paddingVertical: 32, gap: 10 },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontSize: 14, color: colors.textMuted },
}));
