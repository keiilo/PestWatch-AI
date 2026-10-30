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
import { partLabel, pestLabel } from '@/labels';
import { colors, radius, severityStyles } from '@/theme';
import { Scan } from '@/types';

type SectionProps = { title: string; text: string; tone?: 'green' | 'purple' };

function Section({ title, text, tone = 'green' }: SectionProps) {
  const purple = tone === 'purple';

  return (
    <View style={[styles.section, { backgroundColor: purple ? colors.accentTint : colors.primaryTint }]}>
      <Text style={[styles.sectionTitle, purple && { color: colors.accent }]}>{title}</Text>
      <Text style={styles.sectionText}>{text}</Text>
    </View>
  );
}

export default function RecommendationsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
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
      Alert.alert('Could not save', errorMessage(e));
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

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="IPM Recommendations" onBack={goBack} />
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (error || !scan) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader title="IPM Recommendations" onBack={goBack} />
        <View style={styles.pad}>
          <Callout tone="warning" icon="warning-outline" text={error ?? 'No recommendations to show.'} />
          <AppButton title="Try again" onPress={load} />
        </View>
      </SafeAreaView>
    );
  }

  const sev = severityStyles[scan.severity] ?? severityStyles.none;
  const sample = IS_MOCK_AI ? ' · sample' : '';

  const summary = (
    <View style={styles.summary}>
      <Image source={{ uri: scan.image_url }} style={styles.thumb} />
      <View style={styles.summaryBody}>
        <Text style={styles.summaryPart}>{partLabel(scan.plant_part)}</Text>
        <Text style={styles.summaryTitle}>{pestLabel(top?.pest?.name)}</Text>
        <Text style={styles.summarySev}>
          {sev.label}
          {sample}
        </Text>
        {IS_MOCK_AI ? <Text style={styles.summaryNote}>Sample data · Not AI validated</Text> : null}
      </View>
    </View>
  );

  const included = [
    rec?.cultural_control ? 'Cultural control' : null,
    rec?.biological_control ? 'Biological control' : null,
    rec?.chemical_option ? 'Responsible chemical control' : null,
    rec?.safety_notes ? 'Safety notes' : null,
  ].filter(Boolean) as string[];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title="IPM Recommendations" onBack={goBack} />
      <ScrollView contentContainerStyle={styles.container}>
        {saved ? (
          <>
            <View style={styles.savedCard}>
              <Ionicons name="checkmark-circle" size={64} color={colors.primary} />
              <Text style={styles.savedTitle}>Recommendations saved</Text>
              <Text style={styles.savedText}>Your eggplant IPM guidance has been saved with this scan.</Text>
            </View>

            {summary}

            <View style={styles.checklist}>
              <Text style={styles.checkTitle}>Included in your saved guidance</Text>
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
                {rec.cultural_control ? <Section title="Cultural control" text={rec.cultural_control} /> : null}
                {rec.biological_control ? <Section title="Biological control" text={rec.biological_control} /> : null}
                {rec.chemical_option ? (
                  <Section title="Responsible chemical control" text={rec.chemical_option} tone="purple" />
                ) : null}
                {rec.safety_notes ? <Section title="Safety notes" text={rec.safety_notes} /> : null}
              </>
            ) : (
              <Callout tone="warning" icon="information-circle-outline" text="No recommendations available for this result." />
            )}
          </>
        )}

        <Text style={styles.consult}>Consult an agricultural technician before applying pesticides.</Text>

        {saved ? (
          <AppButton title="Recommendations Saved" onPress={() => undefined} disabled />
        ) : (
          <AppButton title="Save Recommendations" onPress={save} loading={saving} disabled={!rec} />
        )}
        <AppButton title="View Scan Details" variant="outline" onPress={goBack} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 20, gap: 14 },
  container: { padding: 20, paddingBottom: 40, gap: 12 },
  loader: { marginTop: 40 },
  summary: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.field },
  summaryBody: { flex: 1 },
  summaryPart: { fontSize: 12, fontWeight: '600', color: colors.accent },
  summaryTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  summarySev: { fontSize: 13, fontWeight: '600', color: colors.primary, marginTop: 2 },
  summaryNote: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  section: { borderRadius: radius.md, padding: 14, gap: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  sectionText: { fontSize: 14, color: colors.text, lineHeight: 21, flexShrink: 1 },
  consult: { fontSize: 13, fontWeight: '700', color: colors.primary },
  savedCard: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  savedTitle: { fontSize: 22, fontWeight: '700', color: colors.primary },
  savedText: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  checklist: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
  },
  checkTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});