import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { translate } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles, TOUCH_TARGET, useColors } from '@/theme';

import { HelpButton } from './HelpButton';

export function ScreenHeader({
  title,
  onBack,
  help,
}: {
  title: string;
  onBack?: () => void;
  help?: string;
}) {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();

  function goBack() {
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <View style={[styles.row, centered]}>
      <Pressable
        onPress={goBack}
        style={styles.back}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={translate('common.back')}
      >
        <Ionicons name="arrow-back" size={20} color={colors.text} />
      </Pressable>
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      {help ? <HelpButton text={help} title={title} /> : null}
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 20 },
  back: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
}));