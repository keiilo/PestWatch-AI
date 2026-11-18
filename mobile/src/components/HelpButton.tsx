import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { appAlert } from '@/components/AppDialog';
import { translate } from '@/i18n/LanguageContext';
import { colors, makeStyles, TOUCH_TARGET, useColors } from '@/theme';

type Props = {
  // Ang paliwanag na lalabas kapag pinindot, at babasahin ng screen reader.
  text: string;
  title?: string;
  // Kapag may onPress (hal. buksan ang Help Center), iyon ang gagawin sa halip na popup
  onPress?: () => void;
};

// Maliit na "?" button. Para sa mga hindi sanay sa app, may simpleng
// paliwanag dito; para naman sa TalkBack/VoiceOver, binabasa ang text.
export function HelpButton({ text, title, onPress }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const heading = title ?? translate('help.title');

  return (
    <Pressable
      onPress={onPress ?? (() => appAlert(heading, text))}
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

const useStyles = makeStyles(() => StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
