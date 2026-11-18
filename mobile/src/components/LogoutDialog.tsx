import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { MASCOT, MASCOT_RATIO } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, TOUCH_TARGET, useColors } from '@/theme';

type Props = {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
};

const MASCOT_HEIGHT = 110;

// "Are you logging out?": larawan, maikling paliwanag, at Cancel / Log out
export function LogoutDialog({ visible, onCancel, onConfirm }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={busy ? undefined : onCancel} accessibilityLabel={t('common.cancel')} />
        <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
          <Pressable
            onPress={onCancel}
            disabled={busy}
            style={styles.close}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('common.cancel')}
          >
            <Ionicons name="close" size={22} color={colors.textMuted} />
          </Pressable>

          <View style={styles.art}>
            <Image source={MASCOT} style={styles.mascot} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View style={styles.badge}>
              <Ionicons name="log-out-outline" size={18} color={colors.white} />
            </View>
          </View>

          <Text style={styles.title} accessibilityRole="header">
            {t('logout.title')}
          </Text>
          <Text style={styles.body}>{t('logout.body')}</Text>

          <View style={styles.buttons}>
            <Pressable
              onPress={onCancel}
              disabled={busy}
              style={({ pressed }) => [styles.button, styles.cancel, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.cancelText}>{t('common.cancel')}</Text>
            </Pressable>
            <Pressable
              onPress={confirm}
              disabled={busy}
              style={({ pressed }) => [styles.button, styles.logout, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              {busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.logoutText}>{t('profile.logout')}</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 22,
      paddingTop: 28,
      paddingBottom: 22,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 14,
    },
    close: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: TOUCH_TARGET,
      height: TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    art: {
      width: 132,
      height: 132,
      borderRadius: 66,
      backgroundColor: colors.accentTint,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    mascot: { height: MASCOT_HEIGHT, width: MASCOT_HEIGHT * MASCOT_RATIO },
    badge: {
      position: 'absolute',
      right: 8,
      bottom: 8,
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.dangerText,
      borderWidth: 3,
      borderColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
    body: { fontSize: 15, lineHeight: 22, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
    buttons: { flexDirection: 'row', gap: 12, marginTop: 22, alignSelf: 'stretch' },
    // Hugis-pill na mga button, gaya ng reference
    button: {
      flex: 1,
      minHeight: TOUCH_TARGET + 4,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 14,
    },
    cancel: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
    cancelText: { fontSize: 15, fontWeight: '700', color: colors.text },
    logout: { backgroundColor: colors.primary },
    logoutText: { fontSize: 15, fontWeight: '700', color: colors.white },
    pressed: { opacity: 0.85 },
  })
);
