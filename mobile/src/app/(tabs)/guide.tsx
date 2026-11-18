import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { ScreenHeader } from '@/components/ScreenHeader';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { pestLabel, typeLabel } from '@/labels';
import { centered } from '@/layout';
import { colors, makeStyles, radius, text, TOUCH_TARGET, useColors } from '@/theme';
import { Pest } from '@/types';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TYPE_ICONS: Record<string, IconName> = {
  pest: 'bug-outline',
  disease: 'leaf-outline',
  defect: 'alert-circle-outline',
};

export default function GuideScreen() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { t, language } = useLanguage();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Pest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Hintayin muna ang 0.4 segundo pagkatapos mag-type bago mag-search.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    try {
      const params: Record<string, string> = { 'filter[type]': 'pest,disease,defect' };
      if (query) {
        params['filter[name]'] = query;
      }
      const res = await api.get('/pests', { params, headers: { 'Accept-Language': language } });
      setError(null);
      setItems(res.data.data as Pest[]);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [query, language]);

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

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('guide.title')} onBack={goBack} help={t('help.guide')} />
      <ScrollView contentContainerStyle={[styles.container, centered]} keyboardShouldPersistTaps="handled">
        <Text style={styles.subtitle}>{t('guide.subtitle')}</Text>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder={t('guide.search')}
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

        {loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : error ? (
          <>
            <Callout tone="warning" icon="warning-outline" text={error} />
            <AppButton title={t('common.tryAgain')} onPress={retry} />
          </>
        ) : items.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{t('guide.noMatch')}</Text>
            <Text style={styles.emptyText}>{t('guide.noMatchBody')}</Text>
          </View>
        ) : (
          items.map((pest) => (
            <Pressable
              key={pest.id}
              style={styles.row}
              onPress={() => router.push({ pathname: '/pest', params: { id: String(pest.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`${pestLabel(pest.name)}, ${typeLabel(pest.type)}`}
              accessibilityHint={pest.description ?? t('guide.subtitle')}
            >
              <View style={styles.iconCircle}>
                <Ionicons name={TYPE_ICONS[pest.type] ?? 'bug-outline'} size={22} color={colors.primary} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{pestLabel(pest.name)}</Text>
                <Text style={styles.rowType}>{typeLabel(pest.type)}</Text>
                {pest.description ? (
                  <Text style={styles.rowText} numberOfLines={2}>
                    {pest.description}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 40, gap: 12 },
  subtitle: { fontSize: 14, color: colors.textMuted },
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
  loader: { marginTop: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowType: { fontSize: 12, fontWeight: '600', color: colors.accent, marginTop: 1 },
  rowText: { fontSize: 13, color: colors.textMuted, marginTop: 4, lineHeight: 18 },
  empty: { backgroundColor: colors.primaryTint, borderRadius: radius.lg, padding: 24, alignItems: 'center' },
  // Iisang istilo ng empty state (History at Pest Guide)
  emptyTitle: { ...text.section, fontSize: 18, color: colors.primary, textAlign: 'center' },
  emptyText: { ...text.caption, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 4 },
  // 44px na tap area para sa × ng search
  clearButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));