import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, makeStyles, radius, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function Tip({ text, icon = 'shield-checkmark-outline' }: { text: string; icon?: IconName }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <Ionicons name={icon} size={16} color={colors.primary} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  text: { fontSize: 13, color: colors.text, flexShrink: 1 },
}));