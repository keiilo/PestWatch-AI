import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { ScreenHeader } from '@/components/ScreenHeader';
import { IS_MOCK_AI } from '@/constants';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { partLabel, pestLabel } from '@/labels';
import { centered } from '@/layout';
import { card, colors, radius, screenPadding, text } from '@/theme';
import { Scan } from '@/types';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type SectionProps = { title: string; text: string; icon: IconName; tone?: 'green' | 'purple' };

// Iisang card para sa bawat uri ng control. Ang chemical (purple) lang ang may kulay na
// background, dahil babala ito na dapat may gabay ng technician.
function Section({ title, text: body, icon, tone = 'green' }: SectionProps) {
  const purple = tone === 'purple';
  const fg = purple ? colors.accent : colors.primary;

  return (
    <View style={[styles.section, purple && styles.sectionCaution]}>
      <View style={styles.sectionHead}>
        <View style={[styles.sectionIcon, { backgroundColor: purple ? colors.white : colors.primaryTint }]}>
          <Ionicons name={icon} size={18} color={fg} />
        </View>
        <Text style={[styles.sectionTitle, { color: fg }]} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <Text style={styles.sectionText}>{body}</Text>
    </View>
  );
}

export default function RecommendationsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const [scan, setScan] = useState<Scan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/scans/${id}`);
      const data = res.data.data as Scan;
      setScan(data);
      setSaved(!!data.recommendations_saved);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const top = useMemo(() => {
    const list = scan?.detections ?? [];
    return list.length ? [...list].sort((a, b) => b.confidence - a.confidence)[0] : null;
  }, [scan]);

  const rec = useMemo(() => {
    const list = scan?.recommendations ?? [];
    return list.find((r) => r.pest_id === top?.pest?.id) ?? list[0] ?? null;
  }, [scan, top]);

  async function save() {
    setSaving(true);
    try {
      await api.post(`/scans/${id}/save-recommendations`);
      setSaved(true);
    } catch (e) {
      Alert.alert(t('rec.couldNotSave'), errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({ pathname: '/result', params: { id: String(id) } });
    }
  }

  // "View Scan Details" → Scan Result (ayon sa design), hindi pabalik sa Damage Assessment.
  function viewScanDetails() {
    router.dismissTo({ pathname: '/result', params: { id: String(id) } });
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('rec.title')} onBack={goBack} />
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (error || !scan) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title={t('rec.title')} onBack={goBack} />
        <View style={[styles.pad, centered]}>
          <Callout tone="warning" icon="warning-outline" text={error ?? t('rec.nothing')} />
          <AppButton title={t('common.tryAgain')} onPress={load} />
        </View>
      </SafeAreaView>
    );
  }

  const sevText = t(`sev.${scan.severity}`) + (IS_MOCK_AI ? t('mock.sample') : '');

  const summary = (
    <View style={styles.summary}>
      <Image source={{ uri: scan.image_url }} style={styles.thumb} />
      <View style={styles.summaryBody}>
        <Text style={styles.summaryPart}>{partLabel(scan.plant_part)}</Text>
        <Text style={styles.summaryTitle}>{pestLabel(top?.pest?.name)}</Text>
        <Text style={styles.summarySev}>{sevText}</Text>
        {IS_MOCK_AI ? <Text style={styles.summaryNote}>{t('mock.sampleNote')}</Text> : null}
      </View>
    </View>
  );

  const included = [
    rec?.cultural_control ? t('rec.cultural') : null,
    rec?.physical_control ? t('rec.physical') : null,
    rec?.biological_control ? t('rec.biological') : null,
    rec?.chemical_option ? t('rec.chemical') : null,
    rec?.safety_notes ? t('rec.safety') : null,
  ].filter(Boolean) as string[];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('rec.title')} onBack={goBack} />
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        {saved ? (
          <>
            <View style={styles.savedCard}>
              <Ionicons name="checkmark-circle" size={64} color={colors.primary} />
              <Text style={styles.savedTitle}>{t('rec.savedTitle')}</Text>
              <Text style={styles.savedText}>{t('rec.savedBody')}</Text>
            </View>

            {summary}

            <View style={styles.checklist}>
              <Text style={styles.checkTitle}>{t('rec.included')}</Text>
              {included.map((item) => (
                <View key={item} style={styles.checkRow}>
                  <Ionicons name="checkmark" size={18} color={colors.primary} />
                  <Text style={styles.sectionText}>{item}</Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            {summary}

            {rec ? (
              <>
                {rec.cultural_control ? (
                  <Section icon="leaf-outline" title={t('rec.cultural')} text={rec.cultural_control} />
                ) : null}
                {rec.physical_control ? (
                  <Section icon="hand-left-outline" title={t('rec.physical')} text={rec.physical_control} />
                ) : null}
                {rec.biological_control ? (
                  <Section icon="bug-outline" title={t('rec.biological')} text={rec.biological_control} />
                ) : null}
                {rec.chemical_option ? (
                  <Section icon="flask-outline" title={t('rec.chemical')} text={rec.chemical_option} tone="purple" />
                ) : null}
                {rec.safety_notes ? (
                  <Section icon="shield-checkmark-outline" title={t('rec.safety')} text={rec.safety_notes} />
                ) : null}
              </>
            ) : (
              <Callout tone="warning" icon="information-circle-outline" text={t('rec.none')} />
            )}
          </>
        )}

        <Text style={styles.consult}>{t('rec.consult')}</Text>

        {saved ? (
          <AppButton title={t('rec.savedButton')} onPress={() => undefined} disabled />
        ) : (
          <AppButton title={t('rec.save')} onPress={save} loading={saving} disabled={!rec} />
        )}
        <AppButton title={t('rec.viewDetails')} variant="outline" onPress={viewScanDetails} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 20, gap: 14 },
  container: screenPadding,
  loader: { marginTop: 40 },
  summary: { ...card, flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.field },
  summaryBody: { flex: 1 },
  summaryPart: { fontSize: 12, fontWeight: '600', color: colors.accent },
  summaryTitle: text.section,
  summarySev: { fontSize: 13, fontWeight: '600', color: colors.primary, marginTop: 2 },
  summaryNote: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  section: card,
  sectionCaution: { backgroundColor: colors.accentTint, borderColor: colors.accentTint },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { ...text.section, flex: 1 },
  sectionText: { ...text.body, flexShrink: 1 },
  consult: { fontSize: 13, fontWeight: '700', color: colors.primary },
  // Status card (tagumpay): may kulay pero pareho ang hugis ng ibang card
  savedCard: {
    ...card,
    backgroundColor: colors.primaryTint,
    borderColor: colors.primaryTint,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  savedTitle: { ...text.heading, color: colors.primary, textAlign: 'center' },
  savedText: { ...text.body, color: colors.textMuted, textAlign: 'center' },
  checklist: { ...card, gap: 8 },
  checkTitle: { ...text.section, marginBottom: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});