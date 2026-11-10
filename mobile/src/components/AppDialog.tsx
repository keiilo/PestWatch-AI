import React, { useEffect, useState } from 'react';
import { AlertButton, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, makeStyles, radius, TOUCH_TARGET } from '@/theme';

type Dialog = { id: number; title: string; message?: string; buttons: AlertButton[] };

// Ang DialogHost ang magpapakita; dito lang ipinapasa ang bagong dialog.
let push: ((d: Dialog) => void) | null = null;
let nextId = 1;

/**
 * Kapalit ng Alert.alert: parehong mga argumento, pero ipinapakita sa loob ng app
 * (kulay ng PestWatch, gumagana sa dark mode) at hindi sa pop-up ng phone.
 */
export function appAlert(title: string, message?: string, buttons?: AlertButton[]) {
  const list = buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }];
  push?.({ id: nextId++, title, message, buttons: list });
}

// Ilagay nang isang beses sa root layout (sa loob ng ThemeProvider).
export function DialogHost() {
  const styles = useStyles();
  const [queue, setQueue] = useState<Dialog[]>([]);
  const current = queue[0];

  useEffect(() => {
    push = (d) => setQueue((q) => [...q, d]);
    return () => {
      push = null;
    };
  }, []);

  function press(button?: AlertButton) {
    setQueue((q) => q.slice(1));
    // Hintayin munang magsara ang dialog bago buksan ang camera o gallery
    if (button?.onPress) {
      setTimeout(() => button.onPress?.(), 250);
    }
  }

  // Pindot sa labas o Back button: parang "Cancel" (o isasara lang kung isa ang button)
  function dismiss() {
    if (!current) return;
    const cancel = current.buttons.find((b) => b.style === 'cancel');
    if (cancel || current.buttons.length === 1) {
      press(cancel ?? current.buttons[0]);
    }
  }

  // Dalawa o kaunti: magkatabi. Tatlo pataas: patayo (hal. pagpili ng larawan o tema)
  const stacked = (current?.buttons.length ?? 0) > 2;
  const ordered = current
    ? stacked
      ? [...current.buttons.filter((b) => b.style !== 'cancel'), ...current.buttons.filter((b) => b.style === 'cancel')]
      : current.buttons
    : [];

  return (
    <Modal transparent animationType="fade" visible={!!current} onRequestClose={dismiss} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessibilityLabel="Close" />
        {current ? (
          <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
            <Text style={styles.title} accessibilityRole="header">
              {current.title}
            </Text>
            {current.message ? (
              <ScrollView style={styles.messageScroll}>
                <Text style={styles.message}>{current.message}</Text>
              </ScrollView>
            ) : null}
            <View style={[styles.buttons, stacked && styles.buttonsStacked]}>
              {ordered.map((b, i) => {
                const tone = b.style === 'destructive' ? 'danger' : b.style === 'cancel' ? 'cancel' : 'primary';
                return (
                  <Pressable
                    key={`${b.text}-${i}`}
                    onPress={() => press(b)}
                    style={({ pressed }) => [
                      styles.button,
                      !stacked && styles.buttonRow,
                      tone === 'primary' && styles.primary,
                      tone === 'danger' && styles.danger,
                      tone === 'cancel' && styles.cancel,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[styles.buttonText, tone === 'cancel' && styles.cancelText]}
                      numberOfLines={2}
                    >
                      {b.text}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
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
    messageScroll: { maxHeight: 360, marginTop: 10 },
    message: { fontSize: 15, lineHeight: 22, color: colors.textMuted, textAlign: 'center' },
    buttons: { flexDirection: 'row', gap: 10, marginTop: 22 },
    buttonsStacked: { flexDirection: 'column' },
    button: {
      minHeight: TOUCH_TARGET + 4,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    buttonRow: { flex: 1 },
    primary: { backgroundColor: colors.primary },
    danger: { backgroundColor: colors.dangerText },
    cancel: { backgroundColor: colors.field, borderWidth: 1, borderColor: colors.border },
    pressed: { opacity: 0.85 },
    buttonText: { fontSize: 15, fontWeight: '700', color: colors.white, textAlign: 'center' },
    cancelText: { color: colors.text },
  })
);
