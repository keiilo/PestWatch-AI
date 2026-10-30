import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, severityStyles } from '@/theme';

export function SeverityBadge({ severity, suffix = '' }: { severity: string; suffix?: string }) {
  const s = severityStyles[severity as keyof typeof severityStyles] ?? severityStyles.none;

  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.text, { color: s.text }]}>
        {s.label}
        {suffix}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 4,
  },
  text: { fontSize: 12, fontWeight: '600' },
});