import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TONES = {
  success: { bg: colors.primaryTint, fg: colors.primary },
  warning: { bg: colors.warningBg, fg: colors.warningText },
  accent: { bg: colors.accentTint, fg: colors.accent },
};

type Props = {
  tone?: keyof typeof TONES;
  icon?: IconName;
  title?: string;
  text?: string;
  children?: React.ReactNode;
};

export function Callout({ tone = 'success', icon, title, text, children }: Props) {
  const t = TONES[tone];

  return (
    <View style={[styles.box, { backgroundColor: t.bg }]}>
      {icon ? <Ionicons name={icon} size={20} color={t.fg} style={styles.icon} /> : null}
      <View style={styles.body}>
        {title ? <Text style={[styles.title, { color: t.fg }]}>{title}</Text> : null}
        {text ? <Text style={styles.text}>{text}</Text> : null}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: 10, borderRadius: radius.md, padding: 14 },
  icon: { marginTop: 1 },
  body: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  text: { fontSize: 13, color: colors.text, lineHeight: 19 },
});