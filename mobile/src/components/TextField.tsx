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
  // Pula ang field pero walang sariling mensahe (hal. email kapag mali ang email o password)
  invalid?: boolean;
  // Itago ang label sa itaas (placeholder na lang ang makikita), hal. sa Login at Register
  hideLabel?: boolean;
  // Puting background sa halip na abo
  plain?: boolean;
};

export function TextField({ label, icon, secure = false, error, invalid = false, hideLabel = false, plain = false, ...rest }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const [hidden, setHidden] = useState(secure);
  const showMessage = Boolean(error);
  const hasError = showMessage || invalid;

  return (
    <View style={styles.wrap}>
      {hideLabel ? null : <Text style={styles.label}>{label}</Text>}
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
      {/* Error sa mismong ilalim ng field (pulang icon at text). Mawawala kapag binago ang laman. */}
      {showMessage ? (
        <View style={styles.errorRow} accessibilityRole="alert" accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={16} color={colors.dangerText} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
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
  // Pulang border at mapusyaw na pulang background kapag may error
  fieldError: { borderColor: colors.dangerText, borderWidth: 1.5, backgroundColor: colors.dangerBg },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 12 },
  errorRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 6, paddingHorizontal: 2 },
  errorText: { flexShrink: 1, color: colors.dangerText, fontSize: 13, lineHeight: 17 },
}));
