import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { ReadAloudButton } from '@/components/ReadAloudButton';
import { ScanPhoto } from '@/components/ScanPhoto';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SeverityBadge } from '@/components/SeverityBadge';
import { CONFIDENCE_THRESHOLD } from '@/constants';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { partLabel, pestLabel } from '@/labels';
import { centered } from '@/layout';
import { card, colors, makeStyles, radius, screenPadding, text, TOUCH_TARGET, useColors } from '@/theme';
import { Scan } from '@/types';

export default function ResultScreen() {
  const colors = useColors();
  const styles = useStyles();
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
    // Galing mismo sa pag-scan (may aiPrediction param): balik sa Scan screen, ayon sa design.
    if (aiPrediction !== undefined) {
      router.replace('/scan');
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  function askOffice() {
    appAlert(t('office.title'), t('office.body'));
  }

  function notCorrect() {
    appAlert(t('notCorrect.title'), t('notCorrect.body'));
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
  // Hindi talong ang litrato (hal. screen, tao, hayop): "Not recognized" na may sariling payo
  const isNotEggplant = normalizedPrediction === 'not eggplant';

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

  // Babasahin nang malakas ng "Pakinggan": bawat bahagi ay hiwalay na pangungusap
  function spoken(parts: (string | null | undefined | false)[]): string {
    return parts
      .filter((p): p is string => Boolean(p && p.trim()))
      .map((p) => (/[.!?]$/.test(p.trim()) ? p.trim() : `${p.trim()}.`))
      .join(' ');
  }
  const damageSpoken =
    currentScan.severity !== 'none'
      ? `${t('result.assessTitle')}: ${t(`sev.${currentScan.severity}`)}. ${t('result.estimated', {
          pct: currentScan.damage_percent,
        })}`
      : null;

  function renderAssessment() {
    const assessed = currentScan.severity !== 'none';

    return (
      <View style={styles.assessCard}>
        <Text style={styles.assessTitle} accessibilityRole="header">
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

            {/* Tantiya ng AI ang antas; puwedeng itama ng magsasaka */}
            <AppButton
              title={t('result.adjustAssessment')}
              variant="outline"
              onPress={() =>
                router.push({
                  pathname: '/damage',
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
          <ScanPhoto
            uri={currentScan.image_url}
            markedUri={currentScan.marked_image_url}
            label={part}
          />

          <View style={styles.healthyCard}>
            <Text style={styles.healthyTitle} accessibilityRole="header">
              Healthy Eggplant
            </Text>

            <Text style={styles.body}>
              No pest detected. The AI classified this
              eggplant as healthy.
            </Text>

            <ReadAloudButton
              text={spoken([
                'Healthy Eggplant',
                'No pest detected. The AI classified this eggplant as healthy.',
                t('result.saved'),
              ])}
            />
          </View>

          {/* Naka-save na ang scan sa server; ipaalam ito sa farmer */}
          <Callout
            tone="success"
            icon="checkmark-circle-outline"
            text={t('result.saved')}
          />

          <AppButton
            title={t('result.viewHistory')}
            onPress={() => router.replace('/history')}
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
          <ScanPhoto
            uri={currentScan.image_url}
            markedUri={currentScan.marked_image_url}
            label={part}
          />

          <View style={styles.unknown}>
            <Text style={styles.unknownBadge}>
              {isNotEggplant
                ? t('result.noPestFound')
                : aiAvailable
                ? t('result.unknownBadge', {
                    pct: Math.round(aiPct),
                    min: Math.round(CONFIDENCE_THRESHOLD * 100),
                  })
                : top
                  ? t('result.unknownBadge', {
                      pct,
                      min: Math.round(
                        CONFIDENCE_THRESHOLD * 100
                      ),
                    })
                  : t('result.noPestFound')}
            </Text>

            <Text style={styles.unknownTitle} accessibilityRole="header">
              {t('result.unknownTitle')}
            </Text>

            <Text style={styles.body}>
              {isNotEggplant ? t('result.notEggplant') : t('result.unknownBody')}
            </Text>

            <ReadAloudButton
              text={spoken([
                t('result.unknownTitle'),
                isNotEggplant ? t('result.notEggplant') : t('result.unknownBody'),
                t('result.tryClearer'),
                t('result.tryClearerBody'),
              ])}
            />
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
            title={t('result.requestTech')}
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
        <ScanPhoto
            uri={currentScan.image_url}
            markedUri={currentScan.marked_image_url}
            label={part}
          />

        <Text style={styles.pestName} accessibilityRole="header">
          {pestLabel(isOtherDefect ? 'other_defect' : pest?.name)}
        </Text>

        <View style={styles.confPill}>
          <Ionicons name="checkmark-circle" size={14} color={colors.successText} />
          <Text style={styles.confText}>
            {t('result.confidence', {
              pct: aiAvailable ? Math.round(aiPct) : pct,
            })}
          </Text>
        </View>

        <ReadAloudButton
          text={spoken([
            pestLabel(isOtherDefect ? 'other_defect' : pest?.name),
            t('result.confidence', { pct: aiAvailable ? Math.round(aiPct) : pct }),
            pest?.description,
            pest?.symptoms ? `${t('result.possibleDamage')} ${pest.symptoms}` : null,
            damageSpoken,
          ])}
        />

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
            title={pestLabel('other_defect')}
            text="The AI identified a possible abnormality outside the recognized pest classes. Confirm the result with an agriculture specialist."
          />
        ) : null}

        {renderAssessment()}

        <Pressable
          onPress={notCorrect}
          style={styles.linkWrap}
          accessibilityRole="button"
          accessibilityLabel={t('result.notCorrect')}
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

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 20, gap: 14 },
  container: screenPadding,
  loader: { marginTop: 40 },

  // Pangalan ng peste: iisang heading style sa buong scan flow
  pestName: { ...text.heading, marginTop: 4 },
  confPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.successBg,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  confText: { fontSize: 12, fontWeight: '600', color: colors.successText },
  body: text.body,
  bold: { fontWeight: '700' },

  // Damage Assessment card: iisang card style
  assessCard: { ...card, width: '100%' },
  assessTitle: text.section,
  assessSubtitle: text.caption,

  // Status cards (may kulay dahil status ang ipinapakita): pareho ang hugis ng card
  healthyCard: { ...card, backgroundColor: colors.successBg, borderColor: colors.successBg, width: '100%' },
  healthyTitle: { ...text.heading, color: colors.successText },
  unknown: { ...card, backgroundColor: colors.accentTint, borderColor: colors.accentTint, width: '100%' },
  unknownBadge: { fontSize: 12, fontWeight: '600', color: colors.accent },
  unknownTitle: text.heading,

  linkWrap: { alignSelf: 'center', minHeight: TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: 12 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  disclaimer: { ...text.caption, textAlign: 'center' },
}));
