import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/theme';

const TONES = {
  warning: { bg: colors.warningBg, fg: colors.warningText, icon: 'warning-outline' },
  success: { bg: colors.successBg, fg: colors.successText, icon: 'checkmark-circle-outline' },
  neutral: { bg: colors.accentTint, fg: colors.accent, icon: 'help-circle-outline' },
} as const;

export const StatusBadge = React.memo(function StatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: keyof typeof TONES;
}) {
  const t = TONES[tone];

  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Ionicons name={t.icon} size={13} color={t.fg} />
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
  },
  text: { fontSize: 12, fontWeight: '600' },
});