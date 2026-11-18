import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { IPM_ICONS, IpmSection as Section } from '@/components/IpmSection';
import { ScreenHeader } from '@/components/ScreenHeader';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { pestLabel, typeLabel } from '@/labels';
import { centered } from '@/layout';
import { colors, makeStyles, radius, screenPadding, text, TOUCH_TARGET, useColors } from '@/theme';
import { Pest, Recommendation } from '@/types';

type PestDetail = Pest & { recommendations?: Recommendation[] };

const LEVELS = ['low', 'moderate', 'high'];

export default function PestScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, language } = useLanguage();
  const [pest, setPest] = useState<PestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState('moderate');

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/pests/${id}`, {
        params: { include: 'recommendations' },
        headers: { 'Accept-Language': language },
      });
      setError(null);
      setPest(res.data.data as PestDetail);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id, language]);

  // "Try again": ipakita ang loading, tapos subukan ulit
  function retry() {
    setLoading(true);
    setError(null);
    load();
  }

  // Kinukuha ang datos pagkatapos ng render (hindi nagse-setState nang sabay sa effect)
  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/guide');
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('guide.title')} onBack={goBack} />
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (error || !pest) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('guide.title')} onBack={goBack} />
        <View style={[styles.pad, centered]}>
          <Callout tone="warning" icon="warning-outline" text={error ?? t('rec.nothing')} />
          <AppButton title={t('common.tryAgain')} onPress={retry} />
        </View>
      </SafeAreaView>
    );
  }

  const rec = pest.recommendations?.find((r) => r.severity === level) ?? null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('guide.title')} onBack={goBack} />
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <Text style={styles.name} accessibilityRole="header">
          {pestLabel(pest.name)}
        </Text>
        <View style={styles.typePill}>
          <Text style={styles.typeText}>{typeLabel(pest.type)}</Text>
        </View>

        {pest.description ? <Text style={styles.body}>{pest.description}</Text> : null}

        {pest.symptoms ? <Section icon={IPM_ICONS.signs} title={t('pest.signs')} text={pest.symptoms} /> : null}

        <Text style={styles.heading} accessibilityRole="header">
          {t('pest.whatToDo')}
        </Text>
        <View style={styles.levels} accessibilityRole="radiogroup">
          {LEVELS.map((value) => {
            const active = level === value;
            return (
              <Pressable
                key={value}
                style={[styles.level, active && styles.levelActive]}
                onPress={() => setLevel(value)}
                accessibilityRole="radio"
                accessibilityLabel={t(`sev.${value}`)}
                accessibilityState={{ selected: active, checked: active }}
              >
                {/* ✓ para hindi kulay lang ang nagpapakita ng napili */}
                {active ? <Ionicons name="checkmark-circle" size={16} color={colors.white} /> : null}
                <Text style={[styles.levelText, active && styles.levelTextActive]} numberOfLines={1}>
                  {t(`sev.${value}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {rec ? (
          <>
            {rec.cultural_control ? (
              <Section icon={IPM_ICONS.cultural} title={t('rec.cultural')} text={rec.cultural_control} />
            ) : null}
            {rec.physical_control ? (
              <Section icon={IPM_ICONS.physical} title={t('rec.physical')} text={rec.physical_control} />
            ) : null}
            {rec.biological_control ? (
              <Section icon={IPM_ICONS.biological} title={t('rec.biological')} text={rec.biological_control} />
            ) : null}
            {rec.chemical_option ? (
              <Section icon={IPM_ICONS.chemical} title={t('rec.chemical')} text={rec.chemical_option} tone="purple" />
            ) : null}
            {rec.safety_notes ? (
              <Section icon={IPM_ICONS.safety} title={t('rec.safety')} text={rec.safety_notes} />
            ) : null}
          </>
        ) : (
          <Callout tone="accent" icon="information-circle-outline" text={t('pest.noGuidance')} />
        )}

        <Text style={styles.consult}>{t('rec.consult')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 20, gap: 14 },
  loader: { marginTop: 40 },
  container: screenPadding,
  name: text.heading,
  typePill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentTint,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  typeText: { fontSize: 12, fontWeight: '600', color: colors.accent },
  body: text.body,
  heading: { ...text.section, marginTop: 8 },
  levels: { flexDirection: 'row', gap: 8 },
  level: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TOUCH_TARGET,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  levelActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  levelText: { fontSize: 13, color: colors.text },
  levelTextActive: { color: colors.white, fontWeight: '700' },
  consult: { fontSize: 13, fontWeight: '700', color: colors.primary },
}));