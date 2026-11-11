import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { colors, makeStyles, radius, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = TextInputProps & {
  label: string;
  icon: IconName;
  secure?: boolean;
  // Kapag may laman, pula ang field at may pulang error box sa ilalim.
  error?: string | null;
  // Itago ang label sa itaas (placeholder na lang ang makikita), hal. sa Login at Register
  hideLabel?: boolean;
  // Puting background sa halip na abo
  plain?: boolean;
};

export function TextField({ label, icon, secure = false, error, hideLabel = false, plain = false, ...rest }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const [hidden, setHidden] = useState(secure);
  const hasError = Boolean(error);

  return (
    <View style={styles.wrap}>
      {hideLabel ? null : <Text style={styles.label}>{label}</Text>}
      {/* Nasa itaas ng field ang error para kita agad kahit nakabukas ang keyboard */}
      {hasError ? (
        <View style={styles.errorBox} accessibilityRole="alert" accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={18} color={colors.dangerText} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
      <View style={[styles.field, plain && styles.fieldPlain, hasError && styles.fieldError]}>
        <Ionicons name={icon} size={20} color={hasError ? colors.dangerText : colors.textMuted} />
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          autoCapitalize="none"
          // Kahit nakatago ang label, binabasa pa rin ito ng screen reader
          accessibilityLabel={label}
          {...rest}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ checked: !hidden }}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.field,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  fieldPlain: { backgroundColor: colors.surface, minHeight: 56, borderRadius: 14 },
  fieldError: { borderColor: colors.dangerText, borderWidth: 1.5 },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 12 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.dangerText,
    borderRadius: radius.md,
  },
  errorText: { flex: 1, color: colors.dangerText, fontSize: 13, fontWeight: '600' },
}));
