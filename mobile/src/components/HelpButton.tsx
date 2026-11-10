import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { translate } from '@/i18n/LanguageContext';
import { colors, TOUCH_TARGET } from '@/theme';

type Props = {
  // Ang paliwanag na lalabas kapag pinindot, at babasahin ng screen reader.
  text: string;
  title?: string;
};

// Maliit na "?" button. Para sa mga hindi sanay sa app, may simpleng
// paliwanag dito; para naman sa TalkBack/VoiceOver, binabasa ang text.
export function HelpButton({ text, title }: Props) {
  const heading = title ?? translate('help.title');

  return (
    <Pressable
      onPress={() => Alert.alert(heading, text)}
      style={styles.button}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={heading}
      accessibilityHint={text}
    >
      <Ionicons name="help" size={18} color={colors.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
