import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IpmSection } from '@/components/IpmSection';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// Mga hakbang sa paggamit ng app (pamagat, paliwanag, icon)
const STEPS: { title: string; body: string; icon: IconName }[] = [
  { title: 'tab.home', body: 'help.home', icon: 'home-outline' },
  { title: 'scan.title', body: 'help.scan', icon: 'scan-outline' },
  { title: 'tab.history', body: 'help.history', icon: 'time-outline' },
  { title: 'guide.title', body: 'help.guide', icon: 'book-outline' },
  { title: 'tab.profile', body: 'help.profile', icon: 'person-outline' },
];

// Help Center: parehong card at icon ng IPM sa Pest Guide.
export default function HelpScreen() {
  const styles = useStyles();
  const { t } = useLanguage();
  const router = useRouter();

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/profile');
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('profile.help')} onBack={goBack} />
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        <Text style={styles.subtitle}>{t('help.title')}</Text>

        {STEPS.map((step, i) => (
          <IpmSection key={step.body} title={`${i + 1}. ${t(step.title)}`} text={t(step.body)} icon={step.icon} />
        ))}

        {/* Kapag kailangan pa ng tulong: ang Agriculture Office (purple, gaya ng babala sa IPM) */}
        <IpmSection title={t('office.title')} text={t('office.body')} icon="call-outline" tone="purple" />
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    container: { padding: 20, paddingBottom: 40, gap: 12 },
    subtitle: { fontSize: 14, color: colors.textMuted },
  })
);
