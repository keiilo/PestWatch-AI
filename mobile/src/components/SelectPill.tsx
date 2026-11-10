import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, makeStyles, radius, useColors } from '@/theme';

export type Option = { label: string; value: string };

type Props = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

export function SelectPill({ options, value, onChange }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) ?? options[0];
  const active = value !== options[0].value;

  return (
    <>
      <Pressable style={[styles.pill, active && styles.pillActive]} onPress={() => setOpen(true)}>
        <Text style={[styles.text, active && styles.textActive]}>{current.label}</Text>
        <Ionicons name="chevron-down" size={16} color={active ? colors.accent : colors.text} />
      </Pressable>

      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            {options.map((o) => (
              <Pressable
                key={o.value}
                style={styles.option}
                onPress={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              >
                <Text style={[styles.optionText, o.value === value && styles.optionActive]}>{o.label}</Text>
                {o.value === value ? <Ionicons name="checkmark" size={18} color={colors.accent} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pillActive: { backgroundColor: colors.accentTint, borderColor: colors.accent },
  text: { fontSize: 14, color: colors.text, fontWeight: '500' },
  textActive: { color: colors.accent },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 32 },
  sheet: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  optionText: { fontSize: 16, color: colors.text },
  optionActive: { color: colors.accent, fontWeight: '700' },
}));