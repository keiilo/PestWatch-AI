import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, makeStyles, radius, useColors } from '@/theme';

type Tone = 'warning' | 'success' | 'neutral';

// Kinukuha sa kasalukuyang tema (light/dark)
function toneLook(c: Colors, tone: Tone) {
  if (tone === 'warning') return { bg: c.warningBg, fg: c.warningText, icon: 'warning-outline' as const };
  if (tone === 'success') return { bg: c.successBg, fg: c.successText, icon: 'checkmark-circle-outline' as const };
  return { bg: c.accentTint, fg: c.accent, icon: 'help-circle-outline' as const };
}

export const StatusBadge = React.memo(function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  const styles = useStyles();
  const t = toneLook(useColors(), tone);

  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Ionicons name={t.icon} size={13} color={t.fg} />
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
});

const useStyles = makeStyles(() =>
  StyleSheet.create({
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
  })
);
