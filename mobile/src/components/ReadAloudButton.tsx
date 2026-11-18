import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, TOUCH_TARGET, useColors } from '@/theme';

// Wika ng app -> mga BCP 47 code na hahanapin sa mga boses ng phone (unang mahanap ang gagamitin).
// Bihira ang boses para sa Bisaya, Ilokano, Bikol, atbp., kaya Filipino ang kasunod na subok.
const VOICE_LANGUAGES: Record<string, string[]> = {
  en: ['en-US', 'en-PH', 'en'],
  fil: ['fil-PH', 'fil', 'tl'],
  ceb: ['ceb', 'fil-PH', 'fil', 'tl'],
  ilo: ['ilo', 'fil-PH', 'fil', 'tl'],
  hil: ['hil', 'fil-PH', 'fil', 'tl'],
  bcl: ['bcl', 'fil-PH', 'fil', 'tl'],
  war: ['war', 'fil-PH', 'fil', 'tl'],
  pam: ['pam', 'fil-PH', 'fil', 'tl'],
  pag: ['pag', 'fil-PH', 'fil', 'tl'],
};

let voicesCache: Speech.Voice[] | null = null;

async function pickVoice(appLanguage: string): Promise<{ language: string; voice?: string }> {
  const wanted = VOICE_LANGUAGES[appLanguage] ?? ['en-US'];
  try {
    voicesCache ??= await Speech.getAvailableVoicesAsync();
  } catch {
    voicesCache = [];
  }
  for (const code of wanted) {
    const lower = code.toLowerCase();
    // Hal. "fil-PH", "fil_PH" o "fil" sa iba't ibang phone
    const matches = voicesCache.filter((v) => {
      const lang = v.language.toLowerCase().replace('_', '-');
      return lang === lower || lang.startsWith(`${lower}-`);
    });
    if (matches.length > 0) {
      const best = matches.find((v) => v.quality === Speech.VoiceQuality.Enhanced) ?? matches[0];
      return { language: best.language, voice: best.identifier };
    }
  }
  // Walang nahanap na boses: ang default na boses ng phone (at ang unang code bilang hint)
  return { language: wanted[0] };
}

/**
 * "Pakinggan": binabasa nang malakas ang text sa wika ng app, para sa mga hindi sanay magbasa.
 * Pindutin ulit para huminto. Humihinto rin kapag umalis sa screen.
 */
export function ReadAloudButton({ text }: { text: string }) {
  const colors = useColors();
  const styles = useStyles();
  const { t, language } = useLanguage();
  const [speaking, setSpeaking] = useState(false);

  // Huminto kapag umalis sa screen o binago ang babasahin
  useFocusEffect(
    useCallback(() => {
      return () => {
        Speech.stop().catch(() => undefined);
      };
    }, [])
  );
  useEffect(() => {
    return () => {
      Speech.stop().catch(() => undefined);
    };
  }, [text]);

  async function toggle() {
    if (speaking) {
      await Speech.stop().catch(() => undefined);
      setSpeaking(false);
      return;
    }
    const { language: lang, voice } = await pickVoice(language);
    setSpeaking(true);
    Speech.speak(text, {
      language: lang,
      voice,
      // Medyo mabagal para mas malinaw sa matatanda
      rate: 0.9,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }

  return (
    <Pressable
      onPress={toggle}
      style={({ pressed }) => [styles.button, speaking && styles.buttonOn, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={speaking ? t('speak.stop') : t('speak.listen')}
      accessibilityState={{ selected: speaking }}
    >
      <Ionicons
        name={speaking ? 'stop-circle' : 'volume-high'}
        size={20}
        color={speaking ? colors.white : colors.primary}
      />
      <Text style={[styles.text, speaking && styles.textOn]}>{speaking ? t('speak.stop') : t('speak.listen')}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    button: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: TOUCH_TARGET,
      paddingHorizontal: 16,
      borderRadius: 999,
      borderWidth: 1.5,
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    buttonOn: { backgroundColor: colors.primary },
    text: { fontSize: 15, fontWeight: '700', color: colors.primary },
    textOn: { color: colors.white },
    pressed: { opacity: 0.85 },
  })
);
