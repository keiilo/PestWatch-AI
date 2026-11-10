import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { card, colors, makeStyles, text, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = { title: string; text: string; icon: IconName; tone?: 'green' | 'purple' };

// Iisang card para sa bawat uri ng IPM control (IPM Recommendations at Pest details).
// Ang chemical (purple) lang ang may kulay na background, dahil babala ito na dapat
// may gabay ng technician.
export function IpmSection({ title, text: body, icon, tone = 'green' }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const purple = tone === 'purple';
  const fg = purple ? colors.accent : colors.primary;

  return (
    <View style={[styles.section, purple && styles.caution]}>
      <View style={styles.head}>
        <View style={[styles.icon, { backgroundColor: purple ? colors.white : colors.primaryTint }]}>
          <Ionicons name={icon} size={18} color={fg} />
        </View>
        <Text style={[styles.title, { color: fg }]} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

// Iisang icon para sa bawat uri ng control sa buong app.
export const IPM_ICONS = {
  signs: 'eye-outline',
  cultural: 'leaf-outline',
  physical: 'hand-left-outline',
  biological: 'bug-outline',
  chemical: 'flask-outline',
  safety: 'shield-checkmark-outline',
} as const;

const useStyles = makeStyles(() => StyleSheet.create({
  section: card,
  caution: { backgroundColor: colors.accentTint, borderColor: colors.accentTint },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { ...text.section, flex: 1 },
  body: { ...text.body, flexShrink: 1 },
}));
