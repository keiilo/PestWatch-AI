import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { PhotoCard } from '@/components/PhotoCard';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, radius } from '@/theme';

type Props = {
  uri: string;
  // Larawang may marka mula sa AI (balangkas ng dahon at pulang kahon sa pinsala)
  markedUri?: string | null;
  label?: string;
};

const HEIGHT = 400;

// Larawan sa Result: ipinapakita muna ang may marka ng pinsala, at puwedeng ilipat sa orihinal.
// Kapag walang marka (hal. hindi talong), ang karaniwang PhotoCard lang.
export function ScanPhoto({ uri, markedUri, label }: Props) {
  const styles = useStyles();
  const { t } = useLanguage();
  const [showMarked, setShowMarked] = useState(true);

  if (!markedUri) {
    return <PhotoCard uri={uri} label={label} height={HEIGHT} />;
  }

  return (
    <View style={styles.wrap}>
      <Image
        source={{ uri: showMarked ? markedUri : uri }}
        style={styles.image}
        // contain: buong larawan at label ng AI ang kita, walang naputol
        resizeMode="contain"
        accessible
        accessibilityRole="image"
        accessibilityLabel={showMarked ? t('photo.marked') : t('photo.original')}
      />
      <View style={styles.toggle} accessibilityRole="tablist">
        {[
          { key: true, text: t('photo.marked') },
          { key: false, text: t('photo.original') },
        ].map((o) => {
          const active = showMarked === o.key;
          return (
            <Pressable
              key={String(o.key)}
              onPress={() => setShowMarked(o.key)}
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              hitSlop={6}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{o.text}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    wrap: { height: HEIGHT, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#111' },
    image: { width: '100%', height: '100%' },
    toggle: {
      position: 'absolute',
      bottom: 10,
      alignSelf: 'center',
      flexDirection: 'row',
      gap: 4,
      padding: 4,
      borderRadius: radius.pill,
      backgroundColor: 'rgba(0,0,0,0.55)',
    },
    chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill },
    chipActive: { backgroundColor: colors.surface },
    chipText: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
    chipTextActive: { color: colors.text },
  })
);
