import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export type Choice = { value: string; label: string; sub?: string; icon?: IconName };

type Props = {
  visible: boolean;
  title: string;
  hint?: string;
  choices: Choice[];
  selected: string;
  onSelect: (value: string) => void;
  onClose: () => void;
};

// Pagpipilian (hal. Wika, Appearance): kapareho ng disenyo ng AppDialog.
export function ChoiceSheet({ visible, title, hint, choices, selected, onSelect, onClose }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const { t } = useLanguage();

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('common.cancel')} />
        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}

          <ScrollView style={styles.list} contentContainerStyle={styles.listContent} accessibilityRole="radiogroup">
            {choices.map((c) => {
              const active = c.value === selected;
              return (
                <Pressable
                  key={c.value}
                  style={({ pressed }) => [styles.row, active && styles.rowActive, pressed && styles.pressed]}
                  onPress={() => {
                    onSelect(c.value);
                    onClose();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active, selected: active }}
                  accessibilityLabel={c.sub ? `${c.label}, ${c.sub}` : c.label}
                >
                  {c.icon ? (
                    <View style={styles.icon}>
                      <Ionicons name={c.icon} size={22} color={colors.primary} />
                    </View>
                  ) : null}
                  <View style={styles.texts}>
                    <Text style={[styles.label, active && styles.labelActive]}>{c.label}</Text>
                    {c.sub ? <Text style={styles.sub}>{c.sub}</Text> : null}
                  </View>
                  {active ? <Ionicons name="checkmark-circle" size={22} color={colors.accent} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable
            style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}
            onPress={onClose}
            accessibilityRole="button"
          >
            <Text style={styles.cancelText}>{t('common.cancel')}</Text>
          </Pressable>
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
    hint: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
    // Siyam na wika: mag-i-scroll ang listahan para hindi lumampas sa screen
    list: { maxHeight: 400, marginTop: 16 },
    listContent: { gap: 8 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: TOUCH_TARGET + 8,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    rowActive: { backgroundColor: colors.accentTint, borderColor: colors.accent },
    pressed: { opacity: 0.85 },
    // Parehong icon ng Pest Guide at Profile
    icon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    texts: { flex: 1 },
    label: { fontSize: 16, fontWeight: '600', color: colors.text },
    labelActive: { color: colors.accent },
    sub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
    cancel: {
      marginTop: 16,
      minHeight: TOUCH_TARGET + 4,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.field,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cancelText: { fontSize: 15, fontWeight: '700', color: colors.text },
  })
);
