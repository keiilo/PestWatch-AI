import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { IS_MOCK_AI } from '@/constants';
import { colors, radius } from '@/theme';

type Props = { uri: string; label?: string; mock?: boolean; height?: number };

export function PhotoCard({ uri, label = 'Eggplant · Talong', mock = false, height = 260 }: Props) {
  return (
    <View style={[styles.wrap, { height }]}>
      <Image source={{ uri }} style={styles.image} resizeMode="cover" />
      <View style={styles.label}>
        <Text style={styles.labelText}>{label}</Text>
      </View>
      {mock && IS_MOCK_AI ? (
        <View style={styles.mock}>
          <Text style={styles.mockText}>Mock data · Not AI validated</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.field },
  image: { width: '100%', height: '100%' },
  label: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.white,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  labelText: { fontSize: 12, fontWeight: '600', color: colors.accent },
  mock: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: colors.white,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  mockText: { fontSize: 11, fontWeight: '600', color: colors.text },
});