import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useLanguage } from '@/i18n/LanguageContext';
import { LANGUAGES } from '@/i18n/translations';
import { colors, makeStyles, radius, useColors } from '@/theme';

export function LanguageSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const colors = useColors();
  const styles = useStyles();
  const { language, setLanguage, t } = useLanguage();

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <Text style={styles.title}>{t('language.title')}</Text>
          <Text style={styles.hint}>{t('language.hint')}</Text>

          <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
          {LANGUAGES.map((l) => {
            const selected = l.code === language;

            return (
              <Pressable
                key={l.code}
                style={[styles.row, selected && styles.rowSelected]}
                onPress={() => {
                  setLanguage(l.code);
                  onClose();
                }}
              >
                <View>
                  <Text style={[styles.name, selected && styles.nameSelected]}>{l.name}</Text>
                  {l.name !== l.english ? <Text style={styles.sub}>{l.english}</Text> : null}
                </View>
                {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.accent} /> : null}
              </Pressable>
            );
          })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: 28 },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 18,
    gap: 8,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  hint: { fontSize: 13, color: colors.textMuted, marginBottom: 6 },
  // Siyam na wika: mag-i-scroll ang listahan para hindi lumampas sa screen.
  list: { maxHeight: 420 },
  listContent: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowSelected: { backgroundColor: colors.accentTint, borderColor: colors.accent },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  nameSelected: { color: colors.accent },
  sub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
}));