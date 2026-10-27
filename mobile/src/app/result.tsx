import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

type Recommendation = {
  id: number;
  severity: string;
  cultural_control?: string | null;
  biological_control?: string | null;
  chemical_option?: string | null;
  safety_notes?: string | null;
};

type Detection = {
  id: number;
  confidence: number;
  pest?: {
    name: string;
    local_name?: string | null;
    type: string;
  };
};

type Scan = {
  id: number;
  image_url: string;
  plant_part?: string;
  variety?: string;
  severity: string;
  damage_percent: number;
  detections?: Detection[];
  recommendations?: Recommendation[];
};

const SEVERITY: Record<string, { label: string; color: string }> = {
  none: { label: 'Walang pinsala', color: '#2e7d32' },
  low: { label: 'Mababa', color: '#f9a825' },
  moderate: { label: 'Katamtaman', color: '#ef6c00' },
  high: { label: 'Malubha', color: '#c62828' },
};

const TYPE_LABEL: Record<string, string> = {
  pest: 'Peste',
  disease: 'Sakit',
  defect: 'Depekto',
  healthy: 'Malusog',
};

const PART_LABEL: Record<string, string> = {
  leaf: 'Dahon',
  stem: 'Tangkay',
  fruit: 'Bunga',
  whole: 'Buong halaman',
};

export default function ResultScreen() {
  const { data } = useLocalSearchParams<{ data: string }>();

  let scan: Scan | null = null;
  try {
    scan = data ? (JSON.parse(data) as Scan) : null;
  } catch {
    scan = null;
  }

  if (!scan) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Walang resulta na maipapakita.</Text>
      </View>
    );
  }

  const sev = SEVERITY[scan.severity] ?? SEVERITY.none;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Image source={{ uri: scan.image_url }} style={styles.image} resizeMode="cover" />

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Lala ng pinsala</Text>
        <Text style={[styles.severity, { color: sev.color }]}>{sev.label}</Text>
        <Text style={styles.muted}>Tinatayang pinsala: {scan.damage_percent}%</Text>
        {scan.plant_part ? (
          <Text style={styles.muted}>Bahagi: {PART_LABEL[scan.plant_part] ?? scan.plant_part}</Text>
        ) : null}
        {scan.variety ? <Text style={styles.muted}>Variety: {scan.variety}</Text> : null}
      </View>

      <Text style={styles.section}>Natuklasan</Text>
      {scan.detections && scan.detections.length > 0 ? (
        scan.detections.map((d) => (
          <View key={d.id} style={styles.card}>
            <Text style={styles.pestName}>{d.pest?.local_name ?? d.pest?.name}</Text>
            <Text style={styles.muted}>
              {TYPE_LABEL[d.pest?.type ?? ''] ?? d.pest?.type} | Tiyak: {Math.round(d.confidence * 100)}%
            </Text>
          </View>
        ))
      ) : (
        <View style={styles.card}>
          <Text style={styles.muted}>Walang nakitang peste o depekto.</Text>
        </View>
      )}

      {scan.recommendations && scan.recommendations.length > 0 ? (
        <>
          <Text style={styles.section}>Payo at gamot</Text>
          {scan.recommendations.map((r) => (
            <View key={r.id} style={styles.card}>
              {r.cultural_control ? (
                <>
                  <Text style={styles.advTitle}>Mga dapat gawin</Text>
                  <Text style={styles.advText}>{r.cultural_control}</Text>
                </>
              ) : null}
              {r.biological_control ? (
                <>
                  <Text style={styles.advTitle}>Natural na paraan</Text>
                  <Text style={styles.advText}>{r.biological_control}</Text>
                </>
              ) : null}
              {r.chemical_option ? (
                <>
                  <Text style={styles.advTitle}>Kemikal</Text>
                  <Text style={styles.advText}>{r.chemical_option}</Text>
                </>
              ) : null}
              {r.safety_notes ? (
                <>
                  <Text style={styles.advTitle}>Paalala sa kaligtasan</Text>
                  <Text style={styles.advText}>{r.safety_notes}</Text>
                </>
              ) : null}
            </View>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f7f2' },
  container: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f7f2' },
  image: { width: '100%', height: 240, borderRadius: 12, marginBottom: 16, backgroundColor: '#e3e8de' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1e6dc',
  },
  cardLabel: { fontSize: 13, color: '#777', marginBottom: 2 },
  severity: { fontSize: 24, fontWeight: '700', marginBottom: 4 },
  muted: { fontSize: 14, color: '#666', marginTop: 2 },
  section: { fontSize: 18, fontWeight: '700', color: '#2e7d32', marginTop: 8, marginBottom: 10 },
  pestName: { fontSize: 18, fontWeight: '600', color: '#222' },
  advTitle: { fontSize: 14, fontWeight: '700', color: '#2e7d32', marginTop: 10, marginBottom: 2 },
  advText: { fontSize: 14, color: '#333', lineHeight: 21 },
});