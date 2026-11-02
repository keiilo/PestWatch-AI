import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { translate } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors } from '@/theme';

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
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {help ? <HelpButton text={help} title={title} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 20 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
});