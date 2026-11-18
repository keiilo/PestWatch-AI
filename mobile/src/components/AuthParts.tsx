import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { GoogleLogo } from '@/components/GoogleLogo';
import { LanguageSheet } from '@/components/LanguageSheet';
import { ServerSheet } from '@/components/ServerSheet';
import { Logo, MASCOT, MASCOT_RATIO } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';
import { LANGUAGES } from '@/i18n/translations';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

// Mapusyaw na lila na background sa itaas ng Login at Register.
export function AuthBackdrop() {
  const styles = useStyles();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.blobTop} />
      <View style={styles.blobSide} />
    </View>
  );
}

// Logo sa kaliwa, pagpili ng wika sa kanan.
export function AuthTopBar() {
  const colors = useColors();
  const styles = useStyles();
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [serverOpen, setServerOpen] = useState(false);
  const current = LANGUAGES.find((l) => l.code === language)?.name ?? '';

  return (
    <View style={styles.topBar}>
      <Logo size={18} />
      <View style={styles.topActions}>
        {/* Address ng server (IP ng laptop): mapapalitan nang hindi nagbi-build ulit ng APK */}
        <Pressable
          style={styles.iconButton}
          onPress={() => setServerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t('server.title')}
          hitSlop={6}
        >
          <Ionicons name="settings-outline" size={18} color={colors.text} />
        </Pressable>
        <Pressable
          style={styles.langPill}
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${t('language.title')}: ${current}`}
        >
          <Ionicons name="globe-outline" size={16} color={colors.text} />
          <Text style={styles.langText} numberOfLines={1}>
            {current}
          </Text>
          <Ionicons name="chevron-down" size={14} color={colors.text} />
        </Pressable>
      </View>
      <LanguageSheet visible={open} onClose={() => setOpen(false)} />
      <ServerSheet visible={serverOpen} onClose={() => setServerOpen(false)} />
    </View>
  );
}

// Ang salita pagkatapos ng huling kuwit ay kulay lila, gaya ng "AI" sa logo
// (hal. "Welcome Back, Farmer!" → "Farmer"). Gumagana sa lahat ng wika.
function splitHighlight(title: string): [string, string, string] {
  const match = title.match(/^(.*,\s*)([^,!?.]+)([!?.]*)$/);
  return match ? [match[1], match[2], match[3]] : [title, '', ''];
}

// Malaking title at subtitle sa kaliwa, mascot sa kanan.
export function AuthHero({ title, subtitle }: { title: string; subtitle: string }) {
  const styles = useStyles();
  const [before, highlight, after] = splitHighlight(title);

  return (
    <View style={styles.hero}>
      <View style={styles.heroText}>
        <Text style={styles.title} accessibilityRole="header">
          {before}
          {highlight ? <Text style={styles.titleAccent}>{highlight}</Text> : null}
          {after}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <View style={styles.heroArt}>
        <View style={styles.heroGlow} />
        <Image source={MASCOT} style={styles.mascot} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
    </View>
  );
}

// Guhit na may "or continue with" sa gitna.
export function OrDivider() {
  const styles = useStyles();
  const { t } = useLanguage();
  return (
    <View style={styles.divider}>
      <View style={styles.line} />
      <Text style={styles.dividerText}>{t('auth.orContinue')}</Text>
      <View style={styles.line} />
    </View>
  );
}

type Provider = 'google' | 'facebook';

// Mga button ng Google at Facebook.
export function SocialButtons({ onPress }: { onPress: (provider: Provider) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.socialRow}>
      <Pressable
        style={({ pressed }) => [styles.social, pressed && styles.pressed]}
        onPress={() => onPress('google')}
        accessibilityRole="button"
        accessibilityLabel="Google"
      >
        <GoogleLogo size={22} />
        <Text style={styles.socialText}>Google</Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [styles.social, pressed && styles.pressed]}
        onPress={() => onPress('facebook')}
        accessibilityRole="button"
        accessibilityLabel="Facebook"
      >
        <Ionicons name="logo-facebook" size={22} color="#1877F2" />
        <Text style={styles.socialText}>Facebook</Text>
      </Pressable>
    </View>
  );
}

// "Your data is safe with us" na card.
export function SafeNote() {
  const colors = useColors();
  const styles = useStyles();
  const { t } = useLanguage();
  return (
    <View style={styles.safeCard} accessible>
      <View style={styles.safeIcon}>
        <Ionicons name="shield-checkmark" size={22} color={colors.accent} />
      </View>
      <View style={styles.safeBody}>
        <Text style={styles.safeTitle}>{t('auth.safeTitle')}</Text>
        <Text style={styles.safeText}>{t('auth.safeBody')}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  blobTop: {
    position: 'absolute',
    top: -160,
    left: -80,
    right: -80,
    height: 420,
    borderBottomLeftRadius: 260,
    borderBottomRightRadius: 260,
    backgroundColor: colors.lavender,
  },
  blobSide: {
    position: 'absolute',
    top: 120,
    right: -90,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.primaryTint,
    opacity: 0.7,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: TOUCH_TARGET,
    maxWidth: 170,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  langText: { fontSize: 14, fontWeight: '600', color: colors.text, flexShrink: 1 },
  hero: { flexDirection: 'row', alignItems: 'center', marginTop: 28, marginBottom: 24, gap: 8 },
  heroText: { flex: 1 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, lineHeight: 34 },
  titleAccent: { color: colors.accent },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 8, lineHeight: 20 },
  heroArt: { width: 110, height: 120, alignItems: 'center', justifyContent: 'center' },
  heroGlow: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.accentTint,
  },
  mascot: { height: 110, width: Math.round(110 * MASCOT_RATIO) },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { fontSize: 13, color: colors.textMuted },
  socialRow: { flexDirection: 'row', gap: 12 },
  social: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  socialText: { fontSize: 15, fontWeight: '600', color: colors.text },
  pressed: { opacity: 0.7 },
  safeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.lavender,
  },
  safeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeBody: { flex: 1 },
  safeTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  safeText: { fontSize: 13, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
}));
