import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { translate } from '@/i18n/LanguageContext';
import { makeStyles, radius, useColors } from '@/theme';

export function SeverityBadge({ severity, suffix = '' }: { severity: string; suffix?: string }) {
  const styles = useStyles();
  const c = useColors();
  const key = ['none', 'low', 'moderate', 'high'].includes(severity) ? severity : 'none';
  // Kulay ayon sa severity at sa kasalukuyang tema
  const s =
    key === 'high'
      ? { bg: c.dangerBg, text: c.dangerText }
      : key === 'moderate'
        ? { bg: c.warningBg, text: c.warningText }
        : { bg: c.successBg, text: c.successText };

  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.text, { color: s.text }]}>
        {translate(`sev.${key}`)}
        {suffix}
      </Text>
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 4,
  },
  text: { fontSize: 12, fontWeight: '600' },
}));