import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { PhotoCard } from '@/components/PhotoCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SeverityBadge } from '@/components/SeverityBadge';
import { IS_MOCK_AI } from '@/constants';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { partLabel } from '@/labels';
import { centered } from '@/layout';
import { card, colors, makeStyles, radius, screenPadding, text, TOUCH_TARGET, useColors } from '@/theme';
import { Scan, Severity } from '@/types';

const LEVELS: Severity[] = ['low', 'moderate', 'high'];

export default function DamageScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();

  const [scan, setScan] = useState<Scan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [severity, setSeverity] = useState<Severity>('moderate');

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/scans/${id}`);
      setError(null);
      const data = res.data.data as Scan;

      setScan(data);
      setSeverity(data.severity === 'none' ? 'moderate' : data.severity);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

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
      router.replace({ pathname: '/result', params: { id: String(id) } });
    }
  }

  async function viewRecommendations() {
    setSaving(true);

    try {
      await api.patch(`/scans/${id}/severity`, { severity });

      router.push({
        pathname: '/recommendations',
        params: { id: String(id) },
      });
    } catch (e) {
      appAlert(t('damage.couldNotSave'), errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('result.assessTitle')} onBack={goBack} />
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (error || !scan) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('result.assessTitle')} onBack={goBack} />
        <View style={[styles.pad, centered]}>
          <Callout tone="warning" icon="warning-outline" text={error ?? t('result.noResult')} />
          <AppButton title={t('common.tryAgain')} onPress={retry} />
        </View>
      </SafeAreaView>
    );
  }

  const part = partLabel(scan.plant_part);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('result.assessTitle')} onBack={goBack} />

      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <PhotoCard uri={scan.image_url} label={part} />

        <Text style={styles.label} accessibilityRole="header">
          {t('damage.severity')}
        </Text>

        <View style={styles.levels} accessibilityRole="radiogroup">
          {LEVELS.map((level) => {
            const active = severity === level;

            return (
              <Pressable
                key={level}
                style={[styles.level, active && styles.levelActive]}
                onPress={() => setSeverity(level)}
                accessibilityRole="radio"
                accessibilityLabel={t(`sev.${level}`)}
                accessibilityState={{ selected: active, checked: active }}
              >
                {/* ✓ para hindi kulay lang ang nagpapakita ng napili */}
                {active ? <Ionicons name="checkmark-circle" size={18} color={colors.white} /> : null}
                <Text style={[styles.levelText, active && styles.levelTextActive]}>
                  {t(`sev.${level}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <SeverityBadge severity={severity} suffix={IS_MOCK_AI ? t('mock.sample') : ''} />

        {IS_MOCK_AI ? <Text style={styles.note}>{t('damage.illustrative')}</Text> : null}

        {top?.pest?.symptoms ? (
          <Callout
            tone="warning"
            icon="information-circle-outline"
            title={t('damage.visible')}
            text={top.pest.symptoms}
          />
        ) : null}

        <View style={styles.affectedRow}>
          <Text style={styles.label}>{t('damage.affectedParts')}</Text>
          <Text style={styles.affectedValue}>{part}</Text>
        </View>

        <AppButton
          title={t('result.viewIpm')}
          onPress={viewRecommendations}
          loading={saving}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 20, gap: 14 },
  container: screenPadding,
  loader: { marginTop: 40 },
  label: text.section,
  levels: { flexDirection: 'row', gap: 8 },
  level: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: TOUCH_TARGET + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  levelText: { fontSize: 14, fontWeight: '600', color: colors.text },
  levelTextActive: { color: colors.white },
  note: text.caption,
  affectedRow: { ...card, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  affectedValue: { fontSize: 14, fontWeight: '600', color: colors.accent },
}));
