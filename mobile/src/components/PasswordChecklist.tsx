import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, radius, useColors } from '@/theme';
import { PASSWORD_RULES } from '@/validation';

type Props = {
  password: string;
  // true pagkatapos pindutin ang Register: pula ang mga rule na hindi pa nasusunod
  showErrors?: boolean;
};

// Listahan ng mga rule sa ilalim ng password field. Lalabas lang kapag may tina-type na,
// at nagiging berde ang bawat rule kapag nasunod.
export function PasswordChecklist({ password, showErrors = false }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useLanguage();

  if (!password) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(250)}
      exiting={FadeOut.duration(150)}
      layout={LinearTransition}
      style={styles.box}
      accessibilityLiveRegion="polite"
    >
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(password);
        const bad = !ok && showErrors;
        const color = ok ? colors.successText : bad ? colors.dangerText : colors.textMuted;
        return (
          <View key={rule.key} style={styles.row} accessible accessibilityLabel={`${t(`pw.rule.${rule.key}`)}: ${ok ? '✓' : '✗'}`}>
            {/* Bagong key kapag nagbago ang status para mag-animate ang icon */}
            <Animated.View key={ok ? 'ok' : 'no'} entering={FadeIn.duration(200)}>
              <Ionicons name={ok ? 'checkmark-circle' : bad ? 'close-circle' : 'ellipse-outline'} size={18} color={color} />
            </Animated.View>
            <Text style={[styles.text, { color }, ok && styles.textOk]}>{t(`pw.rule.${rule.key}`)}</Text>
          </View>
        );
      })}
    </Animated.View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    box: {
      marginTop: -6,
      marginBottom: 16,
      paddingVertical: 10,
      paddingHorizontal: 14,
      gap: 6,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    text: { fontSize: 13 },
    textOk: { fontWeight: '600' },
  })
);
