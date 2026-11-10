import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, makeStyles, useColors } from '@/theme';

// Ang talong na may sombrero (mula sa app icon), walang background.
export const MASCOT = require('../../assets/images/mascot.png');
export const MASCOT_RATIO = 374 / 534; // lapad / taas

export function Logo({ size = 20 }: { size?: number }) {
  const colors = useColors();
  const styles = useStyles();
  const height = Math.round(size * 1.6);

  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel="PestWatch AI">
      <Image source={MASCOT} style={{ height, width: Math.round(height * MASCOT_RATIO) }} resizeMode="contain" />
      <Text style={[styles.text, { fontSize: size }]}>
        PestWatch <Text style={{ color: colors.accent }}>AI</Text>
      </Text>
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontWeight: '700', color: colors.primary },
}));
