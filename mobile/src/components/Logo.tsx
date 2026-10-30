import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

export function Logo({ size = 20 }: { size?: number }) {
  return (
    <View style={styles.row}>
      <Text style={{ fontSize: size + 6 }}>🍆</Text>
      <Text style={[styles.text, { fontSize: size }]}>
        PestWatch <Text style={{ color: colors.accent }}>AI</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { fontWeight: '700', color: colors.primary },
});