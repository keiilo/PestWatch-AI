import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { MockBanner } from '@/components/MockBanner';
import { SelectPill } from '@/components/SelectPill';
import { SeverityBadge } from '@/components/SeverityBadge';
import { IS_MOCK_AI } from '@/constants';
import { errorMessage } from '@/context/AuthContext';
import { formatDate, formatTime, pestLabel } from '@/labels';
import { colors, radius } from '@/theme';
import { Scan } from '@/types';

const DATE_OPTIONS = [
  { label: 'All dates', value: 'all' },
  { label: 'Past 7 days', value: '7' },
  { label: 'Past 30 days', value: '30' },
];

const SEVERITY_OPTIONS = [
  { label: 'All severities', value: 'all' },
  { label: 'Low severity', value: 'low' },
  { label: 'Moderate severity', value: 'moderate' },
  { label: 'High severity', value: 'high' },
];

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default function HistoryScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [days, setDays] = useState('all');
  const [severity, setSeverity] = useState('all');
  const [items, setItems] = useState<Scan[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Hintayin muna ang 0.4 segundo pagkatapos mag-type bago mag-search.
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  const filtersApplied = (severity !== 'all' ? 1 : 0) + (days !== 'all' ? 1 : 0) + (query ? 1 : 0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { include: 'detections' };
      if (severity !== 'all') {
        params['filter[severity]'] = severity;
      }
      if (days !== 'all') {
        params['filter[date_from]'] = isoDaysAgo(Number(days));
      }
      if (query) {
        params['filter[search]'] = query;
      }
      const res = await api.get('/scans', { params });
      setItems(res.data.data.items as Scan[]);
      setTotal(res.data.data.pagination.total);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [severity, days, query]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function clearAll() {
    setSearch('');
    setQuery('');
    setDays('all');
    setSeverity('all');
  }

  const dateLabel = DATE_OPTIONS.find((o) => o.value === days)?.label;
  const sevLabel = SEVERITY_OPTIONS.find((o) => o.value === severity)?.label;
  const appliedText = [dateLabel && days !== 'all' ? dateLabel : null, sevLabel && severity !== 'all' ? sevLabel : null, query ? `"${query}"` : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Scan History</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaAccent}>Eggplant · Talong</Text>
          <Text style={styles.meta}>Newest first</Text>
        </View>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search pest names"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
          />
          {search ? (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filters}>
          <SelectPill options={DATE_OPTIONS} value={days} onChange={setDays} />
          <SelectPill options={SEVERITY_OPTIONS} value={severity} onChange={setSeverity} />
        </View>

        <MockBanner />

        {loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : error ? (
          <>
            <Callout tone="warning" icon="warning-outline" text={error} />
            <AppButton title="Try again" onPress={load} />
          </>
        ) : total === 0 && filtersApplied === 0 ? (
          <>
            <View style={styles.countRow}>
              <Text style={styles.count}>0 previous scans</Text>
              <Text style={styles.metaAccent}>Getting started</Text>
            </View>
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptyEmoji}>🍆</Text>
              </View>
              <Text style={styles.emptyTitle}>No scans yet</Text>
              <Text style={styles.emptyText}>
                Start with a photo of your eggplant fruit or leaf. Your saved scans will appear here.
              </Text>
              <AppButton title="Scan Eggplant" onPress={() => router.push('/scan')} style={styles.emptyButton} />
            </View>
            <Text style={styles.footnote}>Use a clear, well-lit photo of one affected area.</Text>
          </>
        ) : total === 0 ? (
          <>
            <View style={styles.countRow}>
              <Text style={styles.count}>0 matching scans</Text>
              <Text style={styles.metaAccent}>
                {filtersApplied} {filtersApplied === 1 ? 'filter' : 'filters'} applied
              </Text>
            </View>
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons name="search" size={30} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No matching scans</Text>
              <Text style={styles.emptyText}>
                No records match your search or filters. Try another pest name or a wider date range.
              </Text>
              <AppButton title="Clear search & filters" onPress={clearAll} style={styles.emptyButton} />
            </View>
            <Text style={styles.footnote}>Your saved scans haven't changed.</Text>
          </>
        ) : (
          <>
            <View style={styles.countRow}>
              <Text style={styles.count}>
                {total} {filtersApplied ? (total === 1 ? 'matching scan' : 'matching scans') : total === 1 ? 'previous scan' : 'previous scans'}
              </Text>
              <Text style={styles.metaAccent}>
                {filtersApplied
                  ? `${filtersApplied} ${filtersApplied === 1 ? 'filter' : 'filters'} applied`
                  : IS_MOCK_AI
                    ? 'Example records'
                    : ''}
              </Text>
            </View>

            {items.map((scan) => {
              const top = [...(scan.detections ?? [])].sort((a, b) => b.confidence - a.confidence)[0];
              const pct = top ? Math.round(top.confidence * 100) : 0;

              return (
                <Pressable
                  key={scan.id}
                  style={styles.row}
                  onPress={() => router.push({ pathname: '/result', params: { id: String(scan.id) } })}
                >
                  <Image source={{ uri: scan.image_url }} style={styles.thumb} />
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle}>{top ? pestLabel(top.pest?.name) : 'No pest detected'}</Text>
                    <Text style={styles.rowMeta}>
                      {formatDate(scan.scanned_at)} · {formatTime(scan.scanned_at)}
                    </Text>
                    {top ? (
                      <Text style={styles.rowMeta}>
                        {pct}%{IS_MOCK_AI ? ' mock' : ''} confidence
                      </Text>
                    ) : null}
                    <SeverityBadge severity={scan.severity} suffix={IS_MOCK_AI ? ' · mock severity' : ''} />
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>
              );
            })}

            {filtersApplied ? (
              <>
                <Callout tone="success" icon="calendar-outline" text={`Filters: ${appliedText}`} />
                <AppButton title="Clear filters" onPress={clearAll} />
              </>
            ) : null}

            <Text style={styles.footnote}>
              {total > items.length ? `Showing the latest ${items.length} scans.` : "You've reached the end of these results."}
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 40, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metaAccent: { fontSize: 12, fontWeight: '600', color: colors.accent },
  meta: { fontSize: 12, color: colors.textMuted },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 10 },
  filters: { flexDirection: 'row', gap: 10 },
  loader: { marginTop: 24 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { fontSize: 13, fontWeight: '600', color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 10,
  },
  thumb: { width: 68, height: 68, borderRadius: radius.sm, backgroundColor: colors.field },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  emptyCard: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: { fontSize: 34 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.primary },
  emptyText: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 19 },
  emptyButton: { alignSelf: 'stretch', marginTop: 8 },
  footnote: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});