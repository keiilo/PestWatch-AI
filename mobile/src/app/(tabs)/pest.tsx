import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { ScreenHeader } from '@/components/ScreenHeader';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { pestLabel, typeLabel } from '@/labels';
import { centered } from '@/layout';
import { colors, radius } from '@/theme';
import { Pest, Recommendation } from '@/types';

type PestDetail = Pest & { recommendations?: Recommendation[] };

const LEVELS = ['low', 'moderate', 'high'];

function Section({ title, text, tone = 'green' }: { title: string; text: string; tone?: 'green' | 'purple' }) {
  const purple = tone === 'purple';

  return (
    <View style={[styles.section, { backgroundColor: purple ? colors.accentTint : colors.primaryTint }]}>
      <Text style={[styles.sectionTitle, purple && { color: colors.accent }]}>{title}</Text>
      <Text style={styles.sectionText}>{text}</Text>
    </View>
  );
}

export default function PestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const [pest, setPest] = useState<PestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState('moderate');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/pests/${id}`, { params: { include: 'recommendations' } });
      setPest(res.data.data as PestDetail);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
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
          <AppButton title={t('common.tryAgain')} onPress={load} />
        </View>
      </SafeAreaView>
    );
  }

  const rec = pest.recommendations?.find((r) => r.severity === level) ?? null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('guide.title')} onBack={goBack} />
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <Text style={styles.name}>{pestLabel(pest.name)}</Text>
        <View style={styles.typePill}>
          <Text style={styles.typeText}>{typeLabel(pest.type)}</Text>
        </View>

        {pest.description ? <Text style={styles.body}>{pest.description}</Text> : null}

        {pest.symptoms ? <Section title={t('pest.signs')} text={pest.symptoms} /> : null}

        <Text style={styles.heading}>{t('pest.whatToDo')}</Text>
        <View style={styles.levels}>
          {LEVELS.map((value) => {
            const active = level === value;
            return (
              <Pressable
                key={value}
                style={[styles.level, active && styles.levelActive]}
                onPress={() => setLevel(value)}
              >
                <Text style={[styles.levelText, active && styles.levelTextActive]} numberOfLines={1}>
                  {t(`sev.${value}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {rec ? (
          <>
            {rec.cultural_control ? <Section title={t('rec.cultural')} text={rec.cultural_control} /> : null}
            {rec.biological_control ? <Section title={t('rec.biological')} text={rec.biological_control} /> : null}
            {rec.chemical_option ? (
              <Section title={t('rec.chemical')} text={rec.chemical_option} tone="purple" />
            ) : null}
            {rec.safety_notes ? <Section title={t('rec.safety')} text={rec.safety_notes} /> : null}
          </>
        ) : (
          <Callout tone="accent" icon="information-circle-outline" text={t('pest.noGuidance')} />
        )}

        <Text style={styles.consult}>{t('rec.consult')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 20, gap: 14 },
  loader: { marginTop: 40 },
  container: { padding: 20, paddingBottom: 40, gap: 12 },
  name: { fontSize: 24, fontWeight: '700', color: colors.text },
  typePill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentTint,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  typeText: { fontSize: 12, fontWeight: '600', color: colors.accent },
  body: { fontSize: 14, color: colors.text, lineHeight: 21 },
  heading: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 8 },
  levels: { flexDirection: 'row', gap: 8 },
  level: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  levelActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  levelText: { fontSize: 13, color: colors.text },
  levelTextActive: { color: colors.white, fontWeight: '700' },
  section: { borderRadius: radius.md, padding: 14, gap: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  sectionText: { fontSize: 14, color: colors.text, lineHeight: 21 },
  consult: { fontSize: 13, fontWeight: '700', color: colors.primary },
});