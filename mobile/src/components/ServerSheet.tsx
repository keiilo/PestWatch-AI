import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useLanguage } from '@/i18n/LanguageContext';
import { cleanHost, customHost, defaultHost, saveServerHost, testServer } from '@/server';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

type Status = { kind: 'idle' } | { kind: 'testing' } | { kind: 'done'; api: boolean; ai: boolean };

// Pagpalit ng address ng server (IP ng laptop) sa loob ng app, kasama ang "Test connection".
export function ServerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const styles = useStyles();
  const c = useColors();
  const { t } = useLanguage();
  const [host, setHost] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  // Bawat bukas: ipakita ang kasalukuyang naka-save na host
  function onShow() {
    setHost(customHost() ?? defaultHost());
    setStatus({ kind: 'idle' });
  }

  async function test() {
    if (!cleanHost(host)) return;
    setStatus({ kind: 'testing' });
    const r = await testServer(host);
    setStatus({ kind: 'done', ...r });
  }

  async function save() {
    const clean = cleanHost(host);
    // Kapag pareho sa default, burahin ang naka-save para sundin ulit ang default
    await saveServerHost(clean && clean !== defaultHost() ? clean : null);
    onClose();
  }

  async function reset() {
    await saveServerHost(null);
    setHost(defaultHost());
    setStatus({ kind: 'idle' });
  }

  function line(ok: boolean, label: string) {
    return (
      <View style={styles.statusRow}>
        <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={18} color={ok ? c.successText : c.dangerText} />
        <Text style={[styles.statusText, { color: ok ? c.successText : c.dangerText }]}>{label}</Text>
      </View>
    );
  }

  return (
    <Modal transparent animationType="fade" visible={visible} onShow={onShow} onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('common.cancel')} />
          <View style={styles.card} accessibilityViewIsModal>
            <Text style={styles.title} accessibilityRole="header">
              {t('server.title')}
            </Text>
            <Text style={styles.hint}>{t('server.hint')}</Text>

            <View style={styles.field}>
              <Ionicons name="server-outline" size={20} color={c.textMuted} />
              <TextInput
                style={styles.input}
                value={host}
                onChangeText={(v) => {
                  setHost(v);
                  setStatus({ kind: 'idle' });
                }}
                placeholder="192.168.1.3"
                placeholderTextColor={c.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
                accessibilityLabel={t('server.title')}
                returnKeyType="done"
                onSubmitEditing={test}
              />
            </View>

            {status.kind === 'testing' ? (
              <ActivityIndicator color={c.primary} style={styles.status} />
            ) : status.kind === 'done' ? (
              <View style={styles.status} accessibilityLiveRegion="polite">
                {line(status.api, status.api ? t('server.apiOk') : t('server.apiFail'))}
                {line(status.ai, status.ai ? t('server.aiOk') : t('server.aiFail'))}
              </View>
            ) : null}

            <View style={styles.buttons}>
              <Pressable
                style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}
                onPress={test}
                accessibilityRole="button"
              >
                <Text style={styles.secondaryText}>{t('server.test')}</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}
                onPress={save}
                accessibilityRole="button"
              >
                <Text style={styles.primaryText}>{t('server.save')}</Text>
              </Pressable>
            </View>

            {customHost() ? (
              <Pressable onPress={reset} style={styles.reset} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.resetText}>{t('server.reset')}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    flex: { flex: 1 },
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 400,
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 22,
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 14,
    },
    title: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
    hint: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 20 },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 16,
      paddingHorizontal: 14,
      minHeight: 52,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.field,
    },
    input: { flex: 1, fontSize: 16, color: colors.text, paddingVertical: 12 },
    status: { marginTop: 12, gap: 6 },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    statusText: { fontSize: 13, fontWeight: '600', flexShrink: 1 },
    buttons: { flexDirection: 'row', gap: 10, marginTop: 18 },
    button: {
      flex: 1,
      minHeight: TOUCH_TARGET + 4,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondary: { backgroundColor: colors.field, borderWidth: 1, borderColor: colors.border },
    secondaryText: { fontSize: 15, fontWeight: '700', color: colors.text },
    primary: { backgroundColor: colors.primary },
    primaryText: { fontSize: 15, fontWeight: '700', color: colors.white },
    pressed: { opacity: 0.85 },
    reset: { alignSelf: 'center', marginTop: 14, minHeight: TOUCH_TARGET, justifyContent: 'center' },
    resetText: { fontSize: 14, fontWeight: '600', color: colors.accent },
  })
);
