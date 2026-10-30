import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Logo } from '@/components/Logo';
import { SeverityBadge } from '@/components/SeverityBadge';
import { useAuth } from '@/context/AuthContext';
import { firstName, formatDate, partLabel, pestLabel } from '@/labels';
import { colors, radius } from '@/theme';
import { Scan } from '@/types';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function RoundIcon({ name, onPress }: { name: IconName; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.roundIcon} hitSlop={6}>
      <Ionicons name={name} size={20} color={colors.primary} />
    </Pressable>
  );
}

function StatCard({ label, value, sub, icon }: { label: string; value: number; sub: string; icon: IconName }) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statTop}>
        <Text style={styles.statLabel}>{label}</Text>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <Text style={styles.statValue}>
        {value} <Text style={styles.statSub}>{sub}</Text>
      </Text>
    </View>
  );
}

function ScanRow({ scan, onPress }: { scan: Scan; onPress: () => void }) {
  const top = [...(scan.detections ?? [])].sort((a, b) => b.confidence - a.confidence)[0];
  const title = top ? pestLabel(top.pest?.name) : 'No pest detected';

  return (
    <Pressable style={styles.row} onPress={onPress}>
      <Image source={{ uri: scan.image_url }} style={styles.thumb} />
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowMeta}>
          {formatDate(scan.scanned_at)} · {partLabel(scan.plant_part)}
        </Text>
        <SeverityBadge severity={scan.severity} />
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [recent, setRecent] = useState(0);
  const [scans, setScans] = useState<Scan[]>([]);

  const load = useCallback(async () => {
    try {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

      const [list, findings] = await Promise.all([
        api.get('/scans', { params: { include: 'detections' } }),
        api.get('/scans', {
          params: {
            'filter[severity]': 'low,moderate,high',
            'filter[date_from]': sevenDaysAgo,
          },
        }),
      ]);

      setScans((list.data.data.items as Scan[]).slice(0, 3));
      setTotal(list.data.data.pagination.total);
      setRecent(findings.data.data.pagination.total);
    } catch {
      // Kung may error, iiwan lang ang dating laman.
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <Logo />
          <View style={styles.topActions}>
            <RoundIcon name="language-outline" onPress={() => Alert.alert('Language', 'Language options are coming soon.')} />
            <RoundIcon name="notifications-outline" onPress={() => Alert.alert('Notifications', 'No notifications yet.')} />
          </View>
        </View>

        <Text style={styles.hello}>Hello, {firstName(user?.name)}!</Text>
        <Text style={styles.helloSub}>Protect your eggplant crops with PestWatch AI.</Text>

        <View style={styles.scanCard}>
          <Text style={styles.scanTagline}>A photo today. Healthier eggplants tomorrow.</Text>
          <AppButton title="Scan Eggplant" icon="camera-outline" onPress={() => router.push('/scan')} />
          <Pressable style={styles.uploadLink} onPress={() => router.push('/scan')}>
            <Ionicons name="image-outline" size={18} color={colors.accent} />
            <Text style={styles.link}>Upload Photo</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Total Scans" value={total} sub="all time" icon="scan-outline" />
          <StatCard label="Recent Findings" value={recent} sub="past 7 days" icon="bug-outline" />
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.section}>Recent Scans</Text>
          <Pressable onPress={() => router.push('/history')}>
            <Text style={styles.link}>View all →</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : scans.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No scans yet</Text>
            <Text style={styles.emptyText}>Start with a photo of your eggplant fruit or leaf.</Text>
          </View>
        ) : (
          scans.map((scan) => (
            <ScanRow
              key={scan.id}
              scan={scan}
              onPress={() => router.push({ pathname: '/result', params: { id: String(scan.id) } })}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 32 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topActions: { flexDirection: 'row', gap: 10 },
  roundIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hello: { fontSize: 26, fontWeight: '700', color: colors.text, marginTop: 20 },
  helloSub: { fontSize: 14, color: colors.textMuted, marginTop: 4, marginBottom: 16 },
  scanCard: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 16,
    gap: 12,
  },
  scanTagline: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  uploadLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 4 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  statCard: { flex: 1, backgroundColor: colors.primaryTint, borderRadius: radius.md, padding: 14 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statLabel: { fontSize: 13, color: colors.textMuted },
  statValue: { fontSize: 28, fontWeight: '700', color: colors.primary, marginTop: 4 },
  statSub: { fontSize: 12, fontWeight: '400', color: colors.textMuted },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 10 },
  section: { fontSize: 18, fontWeight: '700', color: colors.text },
  loader: { marginTop: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 10,
    marginBottom: 10,
  },
  thumb: { width: 56, height: 56, borderRadius: radius.sm, backgroundColor: colors.field },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  empty: { backgroundColor: colors.primaryTint, borderRadius: radius.lg, padding: 24, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.primary },
  emptyText: { fontSize: 13, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
});