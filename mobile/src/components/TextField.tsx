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
    // Kapag may error, nasa ibabaw ng ibang field ang buong wrap para hindi matakpan ang bubble
    <View style={[styles.wrap, hasError && styles.wrapRaised]}>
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
      {/* Lumulutang na bubble sa ilalim ng field (parang validation ng browser): hindi nito
          itinutulak pababa ang ibang field. Mawawala kapag binago ang laman. */}
      {hasError ? (
        <View style={styles.bubble} accessibilityRole="alert" accessibilityLiveRegion="polite">
          <View style={styles.arrow} />
          <View style={styles.bubbleIcon}>
            <Text style={styles.bubbleIconText}>!</Text>
          </View>
          <Text style={styles.bubbleText}>{error}</Text>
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
  fieldError: { borderColor: colors.dangerText, borderWidth: 1.5 },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 12 },
  // zIndex (iOS) + elevation (Android) para nasa ibabaw ng kasunod na field ang bubble
  wrapRaised: { zIndex: 10, elevation: 10 },
  bubble: {
    position: 'absolute',
    top: '100%',
    left: 0,
    maxWidth: '100%',
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 10,
  },
  // Maliit na tatsulok na nakaturo sa field
  arrow: {
    position: 'absolute',
    top: -7,
    left: 22,
    width: 12,
    height: 12,
    backgroundColor: colors.surface,
    borderLeftWidth: 1,
    borderTopWidth: 1,
    borderColor: colors.border,
    transform: [{ rotate: '45deg' }],
  },
  bubbleIcon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleIconText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  bubbleText: { flexShrink: 1, color: colors.text, fontSize: 14 },
}));
