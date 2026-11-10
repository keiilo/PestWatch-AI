import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, makeStyles } from '@/theme';

type Props = { uri?: string | null; name?: string | null; size?: number };

export function Avatar({ uri, name, size = 84 }: Props) {
  const styles = useStyles();
  const initial = (name ?? 'F').trim().charAt(0).toUpperCase() || 'F';
  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return <Image source={{ uri }} style={[styles.image, circle]} />;
  }

  return (
    <View style={[styles.fallback, circle]}>
      <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{initial}</Text>
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  image: { backgroundColor: colors.field },
  fallback: { backgroundColor: colors.accentTint, alignItems: 'center', justifyContent: 'center' },
  initial: { fontWeight: '700', color: colors.accent },
}));