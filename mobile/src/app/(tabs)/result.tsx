
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
  const { id, aiPrediction, aiConfidence } =
    useLocalSearchParams<{
      id: string;
      aiPrediction?: string;
      aiConfidence?: string;
    }>();

  const router = useRouter();
  const { t } = useLanguage();

  const [scan, setScan] = useState<Scan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  // I-reload pagbalik sa screen para makita agad ang bagong severity.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const top = useMemo(() => {
    const list = scan?.detections ?? [];

    if (list.length === 0) {
      return null;
    }

    return [...list].sort(
      (a, b) => b.confidence - a.confidence
    )[0];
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

  const aiPct = Number(aiConfidence);

  const aiAvailable =
    Boolean(aiPrediction) &&
    aiConfidence !== undefined &&
    aiConfidence !== '' &&
    Number.isFinite(aiPct);

  const normalizedPrediction = String(aiPrediction ?? '')
    .trim()
    .toLowerCase()
    .replace(/_/g, ' ');

  const isHealthy = normalizedPrediction === 'healthy';
  const isOtherDefect = normalizedPrediction === 'other defect';

  const aiRecognized =
    aiAvailable &&
    aiPct >= CONFIDENCE_THRESHOLD * 100;

  const databaseRecognized =
    top !== null &&
    top.confidence >= CONFIDENCE_THRESHOLD;

  const recognized = aiAvailable
    ? aiRecognized && (isHealthy || top !== null)
    : databaseRecognized;

  const pct = Math.round(
    (top?.confidence ?? 0) * 100
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title={t('result.title')}
          onBack={goBack}
        />

        <ActivityIndicator
          color={colors.primary}
          style={styles.loader}
        />
      </SafeAreaView>
    );
  }

  if (error || !scan) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title={t('result.title')}
          onBack={goBack}
        />

        <View style={[styles.pad, centered]}>
          <Callout
            tone="warning"
            icon="warning-outline"
            text={error ?? t('result.noResult')}
          />

          <AppButton
            title={t('common.tryAgain')}
            onPress={load}
          />
        </View>
      </SafeAreaView>
    );
  }

  // Safe non-null scan after the null check above.
  const currentScan = scan;
  const part = partLabel(currentScan.plant_part);

  function renderAssessment() {
    const assessed = currentScan.severity !== 'none';

    return (
      <View style={styles.assessCard}>
        <Text style={styles.assessTitle}>
          {t('result.assessTitle')}
        </Text>

        {assessed ? (
          <>
            <SeverityBadge severity={currentScan.severity} />

            <Text style={styles.body}>
              {t('result.estimated', {
                pct: currentScan.damage_percent,
              })}
            </Text>

            <AppButton
              title={t('result.viewIpm')}
              onPress={() =>
                router.push({
                  pathname: '/recommendations',
                  params: { id: String(currentScan.id) },
                })
              }
            />
          </>
        ) : (
          <>
            <Text style={styles.assessSubtitle}>
              {t('result.notAssessed')}
            </Text>

            <AppButton
              title={t('result.assessButton')}
              onPress={() =>
                router.push({
                  pathname: '/damage',
                  params: { id: String(currentScan.id) },
                })
              }
            />
          </>
        )}
      </View>
    );
  }

  // HEALTHY RESULT
  if (isHealthy && aiRecognized) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title={t('result.title')}
          onBack={goBack}
        />

        <ScrollView
          contentContainerStyle={[styles.container, centered]}
        >
          <PhotoCard
            uri={currentScan.image_url}
            label={part}
            height={220}
          />

          <View style={styles.healthyCard}>
            <Text style={styles.healthyTitle}>
              Healthy Eggplant
            </Text>

            <Text style={styles.body}>
              No pest detected. The AI classified this
              eggplant as healthy.
            </Text>
          </View>

          <AppButton
            title={t('result.retake')}
            onPress={() => router.replace('/scan')}
          />

          <AppButton
            title={t('result.askOffice')}
            variant="outline"
            onPress={askOffice}
          />

          <Text style={styles.disclaimer}>
            {t('result.disclaimer')}
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // LOW CONFIDENCE OR UNCONFIRMED PEST
  if (!recognized) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title={t('result.title')}
          onBack={goBack}
        />

        <ScrollView
          contentContainerStyle={[styles.container, centered]}
        >
          <PhotoCard
            uri={currentScan.image_url}
            label={part}
            height={220}
          />

          <View style={styles.unknown}>
            <Text style={styles.unknownBadge}>
              {aiAvailable
                ? `${Math.round(aiPct)}% confidence · Below ${Math.round(
                    CONFIDENCE_THRESHOLD * 100
                  )}%`
                : top
                  ? t('result.unknownBadge', {
                      pct,
                      min: Math.round(
                        CONFIDENCE_THRESHOLD * 100
                      ),
                    })
                  : t('result.noPestFound')}
            </Text>

            <Text style={styles.unknownTitle}>
              {t('result.unknownTitle')}
            </Text>

            <Text style={styles.body}>
              {t('result.unknownBody')}
            </Text>
          </View>

          <Callout
            tone="success"
            icon="sunny-outline"
            title={t('result.tryClearer')}
            text={t('result.tryClearerBody')}
          />

          <AppButton
            title={t('result.retake')}
            onPress={() => router.replace('/scan')}
          />

          <AppButton
            title={t('result.askOffice')}
            variant="outline"
            onPress={askOffice}
          />

          <Text style={styles.disclaimer}>
            {t('result.disclaimer')}
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // RECOGNIZED PEST OR OTHER DEFECT
  const pest = top?.pest;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title={t('result.title')}
        onBack={goBack}
      />

      <ScrollView
        contentContainerStyle={[styles.container, centered]}
      >
        <PhotoCard
          uri={currentScan.image_url}
          label={part}
          height={220}
        />

        <Text style={styles.pestName}>
          {isOtherDefect
            ? 'Other Defect'
            : pestLabel(pest?.name)}
        </Text>

        <View style={styles.confPill}>
          <Text style={styles.confText}>
            {aiAvailable
              ? `AI Confidence: ${aiPct.toFixed(2)}%`
              : t('result.confidence', { pct })}
          </Text>
        </View>

        {pest?.description ? (
          <Text style={styles.body}>
            {pest.description}
          </Text>
        ) : null}

        {pest?.symptoms ? (
          <Text style={styles.body}>
            <Text style={styles.bold}>
              {t('result.possibleDamage')}{' '}
            </Text>
            {pest.symptoms}
          </Text>
        ) : null}

        {isOtherDefect ? (
          <Callout
            tone="warning"
            icon="information-circle-outline"
            title="Other Defect"
            text="The AI identified a possible abnormality outside the recognized pest classes. Confirm the result with an agriculture specialist."
          />
        ) : null}

        {renderAssessment()}

        <Pressable
          onPress={notCorrect}
          style={styles.linkWrap}
        >
          <Text style={styles.link}>
            {t('result.notCorrect')}
          </Text>
        </Pressable>

        <Text style={styles.disclaimer}>
          {t('result.disclaimer')}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },

  pad: {
    padding: 20,
    gap: 14,
  },

  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },

  loader: {
    marginTop: 40,
  },

  pestName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginTop: 4,
  },

  confPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.successBg,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  confText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.successText,
  },

  body: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 21,
  },

  bold: {
    fontWeight: '700',
  },

  assessCard: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 16,
    gap: 10,
    width: '100%',
  },

  assessTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },

  assessSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },

  healthyCard: {
    backgroundColor: colors.successBg,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
    width: '100%',
  },

  healthyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.successText,
  },

  linkWrap: {
    alignSelf: 'center',
    paddingVertical: 6,
  },

  link: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },

  disclaimer: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },

  unknown: {
    backgroundColor: colors.accentTint,
    borderRadius: radius.lg,
    padding: 16,
    gap: 6,
    width: '100%',
  },

  unknownBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },

  unknownTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },

});
