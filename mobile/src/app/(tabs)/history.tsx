import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { MockBanner } from '@/components/MockBanner';
import { ScanHistoryRow } from '@/components/ScanHistoryRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SelectPill } from '@/components/SelectPill';
import { IS_MOCK_AI } from '@/constants';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles, radius, text, TOUCH_TARGET, useColors } from '@/theme';
import { Scan } from '@/types';

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default function HistoryScreen() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [days, setDays] = useState('all');
  const [severity, setSeverity] = useState('all');
  // 'active' = mga hindi naka-archive (default), 'archived' = mga naka-archive lang
  const [status, setStatus] = useState('active');
  const [items, setItems] = useState<Scan[]>([]);
  const [total, setTotal] = useState(0);
  // Pagination: 10 bawat pahina (galing sa server)
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const dateOptions = useMemo(
    () => [
      { label: t('hist.allDates'), value: 'all' },
      { label: t('hist.past7'), value: '7' },
      { label: t('hist.past30'), value: '30' },
    ],
    [t]
  );

  const severityOptions = useMemo(
    () => [
      { label: t('hist.allSev'), value: 'all' },
      { label: t('hist.lowSev'), value: 'low' },
      { label: t('hist.modSev'), value: 'moderate' },
      { label: t('hist.highSev'), value: 'high' },
    ],
    [t]
  );

  const statusOptions = useMemo(
    () => [
      { label: t('hist.active'), value: 'active' },
      { label: t('hist.archived'), value: 'archived' },
    ],
    [t]
  );

  // Hintayin muna ang 0.4 segundo pagkatapos mag-type bago mag-search.
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = search.trim();
      setQuery((current) => {
        // Bagong search: bumalik sa unang pahina
        if (current !== next) setPage(1);
        return next;
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const filtersApplied =
    (severity !== 'all' ? 1 : 0) + (days !== 'all' ? 1 : 0) + (query ? 1 : 0) + (status !== 'active' ? 1 : 0);

  // Bumalik sa unang pahina kapag binago ang filter
  function withFirstPage(set: (value: string) => void) {
    return (value: string) => {
      set(value);
      setPage(1);
    };
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { include: 'detections', page: String(page) };
      if (severity !== 'all') {
        params['filter[severity]'] = severity;
      }
      if (days !== 'all') {
        params['filter[date_from]'] = isoDaysAgo(Number(days));
      }
      if (query) {
        params['filter[search]'] = query;
      }
      if (status === 'archived') {
        params['filter[archived]'] = 'true';
      }
      const res = await api.get('/scans', { params });
      const pagination = res.data.data.pagination;
      // Nabura ang huling laman ng pahinang ito (hal. pagkatapos mag-delete): lumipat sa huling pahina
      if (page > 1 && page > pagination.last_page) {
        setPage(Math.max(1, pagination.last_page));
        return;
      }
      setItems(res.data.data.items as Scan[]);
      setTotal(pagination.total);
      setLastPage(Math.max(1, pagination.last_page));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [severity, days, query, status, page]);

  function goToPage(next: number) {
    setPage(next);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  // Alisin agad sa listahan, tapos kunin ulit ang pahina para mapunan ang bakanteng puwesto
  function removeFromList(id: number) {
    setItems((list) => list.filter((s) => s.id !== id));
    setTotal((n) => Math.max(0, n - 1));
    load();
  }

  async function toggleArchive(scan: Scan) {
    try {
      await api.patch(`/scans/${scan.id}/${scan.archived ? 'unarchive' : 'archive'}`);
      removeFromList(scan.id);
    } catch (e) {
      appAlert(t('hist.actionFailed'), errorMessage(e));
    }
  }

  // Magtanong muna bago burahin: permanente ito.
  function confirmDelete(scan: Scan) {
    appAlert(t('hist.deleteTitle'), t('hist.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('hist.delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/scans/${scan.id}`);
            removeFromList(scan.id);
          } catch (e) {
            appAlert(t('hist.actionFailed'), errorMessage(e));
          }
        },
      },
    ]);
  }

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
    setStatus('active');
    setPage(1);
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  const dateLabel = dateOptions.find((o) => o.value === days)?.label;
  const sevLabel = severityOptions.find((o) => o.value === severity)?.label;
  const appliedText = [
    status !== 'active' ? t('hist.archived') : null,
    days !== 'all' ? dateLabel : null,
    severity !== 'all' ? sevLabel : null,
    query ? `"${query}"` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const filterText =
    filtersApplied === 1 ? t('hist.filterOne') : t('hist.filterMany', { n: filtersApplied });

  const countText = filtersApplied
    ? total === 1
      ? t('hist.matchOne')
      : t('hist.matchMany', { n: total })
    : total === 1
      ? t('hist.prevOne')
      : t('hist.prevMany', { n: total });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('hist.title')} onBack={goBack} help={t('help.history')} />
      <ScrollView ref={scrollRef} contentContainerStyle={[styles.container, centered]} keyboardShouldPersistTaps="handled">
        <View style={styles.metaRow}>
          <Text style={styles.metaAccent}>{t('photo.label')}</Text>
          <Text style={styles.meta}>{t('hist.newest')}</Text>
        </View>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder={t('hist.search')}
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
          />
          {search ? (
            <Pressable
              onPress={() => setSearch('')}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel={t('common.clearSearch')}
            >
              <Ionicons name="close" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filters}>
          <SelectPill options={dateOptions} value={days} onChange={withFirstPage(setDays)} />
          <SelectPill options={severityOptions} value={severity} onChange={withFirstPage(setSeverity)} />
          <SelectPill options={statusOptions} value={status} onChange={withFirstPage(setStatus)} />
        </View>

        <MockBanner />

        {loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : error ? (
          <>
            <Callout tone="warning" icon="warning-outline" text={error} />
            <AppButton title={t('common.tryAgain')} onPress={load} />
          </>
        ) : total === 0 && filtersApplied === 0 ? (
          <>
            <View style={styles.countRow}>
              <Text style={styles.count}>{t('hist.prevMany', { n: 0 })}</Text>
              <Text style={styles.metaAccent}>{t('hist.gettingStarted')}</Text>
            </View>
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptyEmoji}>🍆</Text>
              </View>
              <Text style={styles.emptyTitle}>{t('hist.emptyTitle')}</Text>
              <Text style={styles.emptyText}>{t('hist.emptyBody')}</Text>
              <AppButton title={t('hist.emptyButton')} onPress={() => router.push('/scan')} style={styles.emptyButton} />
            </View>
            <Text style={styles.footnote}>{t('hist.emptyFoot')}</Text>
          </>
        ) : total === 0 ? (
          <>
            <View style={styles.countRow}>
              <Text style={styles.count}>{t('hist.matchMany', { n: 0 })}</Text>
              <Text style={styles.metaAccent}>{filterText}</Text>
            </View>
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons name="search" size={30} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>{t('hist.noMatchTitle')}</Text>
              <Text style={styles.emptyText}>{t('hist.noMatchBody')}</Text>
              <AppButton title={t('hist.clear')} onPress={clearAll} style={styles.emptyButton} />
            </View>
            <Text style={styles.footnote}>{t('hist.noMatchFoot')}</Text>
          </>
        ) : (
          <>
            <View style={styles.countRow}>
              <Text style={styles.count}>{countText}</Text>
              <Text style={styles.metaAccent}>
                {filtersApplied ? filterText : IS_MOCK_AI ? t('hist.example') : ''}
              </Text>
            </View>

            {items.map((scan) => (
              <ScanHistoryRow
                key={scan.id}
                scan={scan}
                onOpen={() => router.push({ pathname: '/result', params: { id: String(scan.id) } })}
                onToggleArchive={() => toggleArchive(scan)}
                onDelete={() => confirmDelete(scan)}
              />
            ))}

            {filtersApplied ? (
              <>
                <Callout tone="success" icon="calendar-outline" text={t('hist.filtersLabel', { text: appliedText })} />
                <AppButton title={t('hist.clearFilters')} onPress={clearAll} />
              </>
            ) : null}

            {lastPage > 1 ? (
              <View style={styles.pager}>
                <Pressable
                  onPress={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  style={({ pressed }) => [styles.pageButton, page <= 1 && styles.pageButtonOff, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('hist.prev')}
                  accessibilityState={{ disabled: page <= 1 }}
                >
                  <Ionicons name="chevron-back" size={18} color={page <= 1 ? colors.textMuted : colors.primary} />
                  <Text style={[styles.pageButtonText, page <= 1 && styles.pageButtonTextOff]}>{t('hist.prev')}</Text>
                </Pressable>
                <Text style={styles.pageLabel}>{t('hist.page', { page, last: lastPage })}</Text>
                <Pressable
                  onPress={() => goToPage(page + 1)}
                  disabled={page >= lastPage}
                  style={({ pressed }) => [
                    styles.pageButton,
                    page >= lastPage && styles.pageButtonOff,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('hist.next')}
                  accessibilityState={{ disabled: page >= lastPage }}
                >
                  <Text style={[styles.pageButtonText, page >= lastPage && styles.pageButtonTextOff]}>
                    {t('hist.next')}
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color={page >= lastPage ? colors.textMuted : colors.primary} />
                </Pressable>
              </View>
            ) : null}

            {page >= lastPage ? <Text style={styles.footnote}>{t('hist.end')}</Text> : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 40, gap: 12 },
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
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  loader: { marginTop: 24 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  count: { fontSize: 13, fontWeight: '600', color: colors.text, flexShrink: 1 },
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
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: { fontSize: 34 },
  // Iisang istilo ng empty state (History at Pest Guide)
  emptyTitle: { ...text.section, fontSize: 18, color: colors.primary, textAlign: 'center' },
  emptyText: { ...text.caption, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  emptyButton: { alignSelf: 'stretch', marginTop: 8 },
  footnote: { ...text.caption, textAlign: 'center' },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 },
  pageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: TOUCH_TARGET,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  pageButtonOff: { borderColor: colors.border },
  pageButtonText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  pageButtonTextOff: { color: colors.textMuted },
  pageLabel: { fontSize: 13, fontWeight: '600', color: colors.text, textAlign: 'center', flexShrink: 1 },
  pressed: { opacity: 0.8 },
  // 44px na tap area para sa × ng search
  clearButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));