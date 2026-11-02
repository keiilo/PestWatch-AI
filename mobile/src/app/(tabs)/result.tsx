import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { PhotoCard } from '@/components/PhotoCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SeverityBadge } from '@/components/SeverityBadge';
import { CONFIDENCE_THRESHOLD } from '@/constants';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { partLabel, pestLabel } from '@/labels';
import { centered } from '@/layout';
import { colors, radius } from '@/theme';
import { Scan } from '@/types';

export default function ResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const [scan, setScan] = useState<Scan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assessed, setAssessed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/scans/${id}`);
      setScan(res.data.data as Scan);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setAssessed(false);
    load();
  }, [load]);

  const top = useMemo(() => {
    const list = scan?.detections ?? [];
    if (list.length === 0) {
      return null;
    }
    return [...list].sort((a, b) => b.confidence - a.confidence)[0];
  }, [scan]);

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  function askOffice() {
    Alert.alert(t('office.title'), t('office.body'));
  }

  function notCorrect() {
    Alert.alert(t('notCorrect.title'), t('notCorrect.body'));
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('result.title')} onBack={goBack} />
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (error || !scan) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('result.title')} onBack={goBack} />
        <View style={[styles.pad, centered]}>
          <Callout tone="warning" icon="warning-outline" text={error ?? t('result.noResult')} />
          <AppButton title={t('common.tryAgain')} onPress={load} />
        </View>
      </SafeAreaView>
    );
  }

  const recognized = top !== null && top.confidence >= CONFIDENCE_THRESHOLD;
  const pct = Math.round((top?.confidence ?? 0) * 100);
  const part = partLabel(scan.plant_part);

  // Hindi nakilala (mababa ang confidence o walang nakita)
  if (!recognized) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('result.title')} onBack={goBack} />
        <ScrollView contentContainerStyle={[styles.container, centered]}>
          <PhotoCard uri={scan.image_url} label={part} mock height={200} />

          <View style={styles.unknown}>
            <Text style={styles.unknownBadge}>
              {top
                ? t('result.unknownBadge', { pct, min: Math.round(CONFIDENCE_THRESHOLD * 100) })
                : t('result.noPestFound')}
            </Text>
            <Text style={styles.unknownTitle}>{t('result.unknownTitle')}</Text>
            <Text style={styles.body}>{t('result.unknownBody')}</Text>
          </View>

          <Callout
            tone="success"
            icon="sunny-outline"
            title={t('result.tryClearer')}
            text={t('result.tryClearerBody')}
          />

          <AppButton title={t('result.retake')} onPress={() => router.replace('/scan')} />
          <AppButton title={t('result.askOffice')} variant="outline" onPress={askOffice} />

          <Text style={styles.disclaimer}>{t('result.disclaimer')}</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const pest = top?.pest;
  const healthy = pest?.type === 'healthy';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('result.title')} onBack={goBack} />
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <PhotoCard uri={scan.image_url} label={part} mock height={220} />

        <Text style={styles.pestName}>{pestLabel(pest?.name)}</Text>
        <View style={styles.confPill}>
          <Text style={styles.confText}>{t('result.confidence', { pct })}</Text>
        </View>

        {pest?.description ? <Text style={styles.body}>{pest.description}</Text> : null}
        {pest?.symptoms ? (
          <Text style={styles.body}>
            <Text style={styles.bold}>{t('result.possibleDamage')} </Text>
            {pest.symptoms}
          </Text>
        ) : null}

        {healthy ? (
          <Callout tone="success" icon="checkmark-circle-outline" text={t('result.noPest')} />
        ) : (
          <View style={styles.assessCard}>
            <Text style={styles.assessTitle}>{t('result.assessTitle')}</Text>

            {assessed ? (
              <>
                <SeverityBadge severity={scan.severity} />
                <Text style={styles.body}>{t('result.estimated', { pct: scan.damage_percent })}</Text>
                <AppButton
                  title={t('result.viewIpm')}
                  onPress={() => router.push({ pathname: '/recommendations', params: { id: String(scan.id) } })}
                />
              </>
            ) : (
              <>
                <Text style={styles.body}>{t('result.notAssessed')}</Text>
                <AppButton title={t('result.assessButton')} onPress={() => setAssessed(true)} />
              </>
            )}
          </View>
        )}

        <Pressable onPress={notCorrect} style={styles.linkWrap}>
          <Text style={styles.link}>{t('result.notCorrect')}</Text>
        </Pressable>

        <Text style={styles.disclaimer}>{t('result.disclaimer')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 20, gap: 14 },
  container: { padding: 20, paddingBottom: 40, gap: 12 },
  loader: { marginTop: 40 },
  pestName: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: 4 },
  confPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.successBg,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  confText: { fontSize: 12, fontWeight: '600', color: colors.successText },
  body: { fontSize: 14, color: colors.text, lineHeight: 21 },
  bold: { fontWeight: '700' },
  assessCard: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 16,
    gap: 10,
  },
  assessTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  linkWrap: { alignSelf: 'center', paddingVertical: 6 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  disclaimer: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
  unknown: {
    backgroundColor: colors.accentTint,
    borderRadius: radius.lg,
    padding: 16,
    gap: 6,
  },
  unknownBadge: { fontSize: 12, fontWeight: '600', color: colors.accent },
  unknownTitle: { fontSize: 22, fontWeight: '700', color: colors.text },
});