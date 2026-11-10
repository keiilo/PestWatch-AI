import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { IS_MOCK_AI } from '@/constants';
import { translate } from '@/i18n/LanguageContext';
import { colors, makeStyles, PHOTO_HEIGHT, radius } from '@/theme';

type Props = { uri: string; label?: string; mock?: boolean; height?: number };

export function PhotoCard({ uri, label, mock = false, height = PHOTO_HEIGHT }: Props) {
  const styles = useStyles();
  const text = label ?? translate('photo.label');

  return (
    <View style={[styles.wrap, { height }]}>
      <Image
        source={{ uri }}
        style={styles.image}
        resizeMode="cover"
        accessible
        accessibilityRole="image"
        accessibilityLabel={text}
      />
      <View style={styles.label}>
        <Text style={styles.labelText}>{text}</Text>
      </View>
      {mock && IS_MOCK_AI ? (
        <View style={styles.mock}>
          <Text style={styles.mockText}>{translate('mock.badge')}</Text>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  wrap: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.field },
  image: { width: '100%', height: '100%' },
  label: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  labelText: { fontSize: 12, fontWeight: '600', color: colors.accent },
  mock: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    left: 10,
    alignItems: 'flex-end',
  },
  mockText: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
    overflow: 'hidden',
  },
}));