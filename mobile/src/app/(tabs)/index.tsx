import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { EggplantHero } from '@/components/EggplantHero';
import { useTourTarget } from '@/components/AppTour';
import { HelpButton } from '@/components/HelpButton';
import { LanguageSheet } from '@/components/LanguageSheet';
import { NotificationSheet } from '@/components/NotificationSheet';
import { Logo } from '@/components/Logo';
import { StatusBadge } from '@/components/StatusBadge';
import { WeatherCard } from '@/components/WeatherCard';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { firstName, formatRelative, greeting, partLabel, pestLabel } from '@/labels';
import { centered } from '@/layout';
import { confirmedPestName, scanStatus } from '@/status';
import { colors, makeStyles, radius, text, TOUCH_TARGET, useColors } from '@/theme';
import { Scan } from '@/types';

function ScanRow({ scan, onPress }: { scan: Scan; onPress: () => void }) {
  const colors = useColors();
  const styles = useStyles();
  const { t } = useLanguage();
  const status = scanStatus(scan);
  // Pangalan ng natukoy na peste o sakit; "Eggplant" lang kapag walang nakumpirma
  const pest = confirmedPestName(scan);
  const title = pest ? pestLabel(pest) : partLabel(scan.plant_part);

  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${formatRelative(scan.scanned_at)}`}
      accessibilityHint={t('rec.viewDetails')}
    >
      <Image source={{ uri: scan.image_url }} style={styles.thumb} />
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.rowMeta}>{formatRelative(scan.scanned_at)}</Text>
        <StatusBadge label={t(status.labelKey)} tone={status.tone} />
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const compact = width < 360;

  const [loading, setLoading] = useState(true);
  const [scans, setScans] = useState<Scan[]>([]);
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  // Mga bahaging iha-highlight ng mini tutorial (bagong user)
  const tourScan = useTourTarget('scan');
  const tourLanguage = useTourTarget('language');
  const tourNotifications = useTourTarget('notifications');
  const tourHelp = useTourTarget('help');
  const tourRecent = useTourTarget('recent');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/scans', { params: { include: 'detections' } });
      setScans((res.data.data.items as Scan[]).slice(0, 3));
    } catch {
      // Kung may error, iiwan lang ang dating laman.
    } finally {
      setLoading(false);
    }
    // Bilang ng hindi pa nababasang notification (para sa pulang badge sa 🔔)
    api
      .get('/notifications')
      .then((res) => setUnread(res.data.data.unread_count))
      .catch(() => undefined);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <View style={styles.topRow}>
          <Logo />
          <View style={styles.topActions}>
            <Pressable
              ref={tourLanguage}
              style={styles.langButton}
              onPress={() => setLangOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={t('language.title')}
              hitSlop={6}
            >
              <Ionicons name="language-outline" size={20} color={colors.primary} />
            </Pressable>
            <Pressable
              ref={tourNotifications}
              style={styles.bellButton}
              onPress={() => setNotifOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={unread > 0 ? `${t('home.notifTitle')} (${unread})` : t('home.notifTitle')}
              hitSlop={6}
            >
              <Ionicons name={unread > 0 ? 'notifications' : 'notifications-outline'} size={20} color={colors.text} />
              {unread > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
                </View>
              ) : null}
            </Pressable>
            {/* Bubuksan ang buong Help Center (kapareho ng nasa Profile) */}
            <View ref={tourHelp} collapsable={false}>
              <HelpButton
                text={t('help.home')}
                title={t('profile.help')}
                onPress={() => router.push('/profile-help')}
              />
            </View>
          </View>
        </View>

        <Text style={styles.hello}>
          {greeting()},{' '}
          {/* Purple ang pangalan, gaya ng "farmer" sa Login */}
          <Text style={styles.helloName}>{user?.name ? firstName(user.name) : t('home.grower')}</Text>
        </Text>
        {/* Lokasyon at panahon sa ilalim ng pagbati (wala kapag hindi makuha ang panahon) */}
        <View style={styles.weatherWrap}>
          <WeatherCard />
        </View>

        <View style={styles.hero}>
          <View style={styles.heroCircle} />
          <View style={styles.heroArt}>
            <EggplantHero width={compact ? 128 : 164} />
          </View>

          <View style={[styles.heroText, { maxWidth: compact ? '68%' : '62%' }]}>
            <View style={styles.tag}>
              <Ionicons name="flower-outline" size={13} color={colors.accent} />
              <Text style={styles.tagText}>{t('home.tag')}</Text>
            </View>
            <Text style={[styles.heroTitle, compact && styles.heroTitleCompact]}>
              {t('home.heroTitle1')}
              {'\n'}
              {t('home.heroTitle2')}
            </Text>
            <Text style={styles.heroBody}>{t('home.heroBody')}</Text>
          </View>

          <View ref={tourScan} collapsable={false}>
            <AppButton title={t('home.scanButton')} icon="scan-outline" onPress={() => router.push('/scan')} />
          </View>
          <Text style={styles.heroFoot}>{t('home.heroFoot')}</Text>
        </View>

        <View ref={tourRecent} collapsable={false} style={styles.sectionHead}>
          <Text style={styles.section} accessibilityRole="header">
            {t('home.recent')}
          </Text>
          <Pressable
            onPress={() => router.push('/history')}
            accessibilityRole="button"
            accessibilityLabel={t('home.viewAll')}
            style={styles.linkButton}
          >
            <Text style={styles.link}>{t('home.viewAll')}</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : scans.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>{t('home.noScans')}</Text>
            <Text style={styles.emptyText}>{t('home.noScansBody')}</Text>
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

        <Pressable
          style={styles.guideCard}
          onPress={() => router.push('/guide')}
          accessibilityRole="button"
          accessibilityLabel={t('home.guideTitle')}
          accessibilityHint={t('home.guideBody')}
        >
          <View style={styles.guideIcon}>
            <Ionicons name="book-outline" size={22} color={colors.primary} />
          </View>
          <View style={styles.guideBody}>
            <Text style={styles.guideTitle}>{t('home.guideTitle')}</Text>
            <Text style={styles.guideText}>{t('home.guideBody')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      </ScrollView>

      <LanguageSheet visible={langOpen} onClose={() => setLangOpen(false)} />
      <NotificationSheet visible={notifOpen} onClose={() => setNotifOpen(false)} onUnreadChange={setUnread} />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 32 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  langButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: 12,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Pulang bilang ng hindi pa nababasang notification
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.dangerText,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  weatherWrap: { marginTop: 6, marginBottom: 16, minHeight: 20, justifyContent: 'center' },
  hello: { fontSize: 26, fontWeight: '700', color: colors.text, marginTop: 20 },
  helloName: { color: colors.accent },
  hero: {
    backgroundColor: colors.accentTint,
    borderRadius: 24,
    padding: 20,
    gap: 14,
    overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute',
    right: -50,
    top: -30,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.heroCircle,
  },
  heroArt: { position: 'absolute', right: 6, top: 8 },
  heroText: { gap: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tagText: { fontSize: 11, fontWeight: '700', color: colors.accent, letterSpacing: 0.6 },
  heroTitle: { fontSize: 24, fontWeight: '700', color: colors.text, lineHeight: 30 },
  heroTitleCompact: { fontSize: 20, lineHeight: 26 },
  heroBody: { fontSize: 13, color: colors.textMuted, lineHeight: 19 },
  heroFoot: { fontSize: 12, color: colors.accent, textAlign: 'center' },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
  },
  section: { ...text.section, fontSize: 18 },
  link: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  // 44px na tap area para sa "View all"
  linkButton: { minHeight: TOUCH_TARGET, justifyContent: 'center', paddingLeft: 12 },
  loader: { marginTop: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 10,
    marginBottom: 10,
  },
  thumb: { width: 60, height: 60, borderRadius: radius.sm, backgroundColor: colors.field },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  empty: { backgroundColor: colors.primaryTint, borderRadius: radius.lg, padding: 24, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.primary },
  emptyText: { fontSize: 13, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
  guideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 14,
    marginTop: 10,
  },
  guideIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideBody: { flex: 1 },
  guideTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  guideText: { fontSize: 13, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
}));