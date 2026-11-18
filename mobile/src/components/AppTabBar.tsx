import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTourTarget } from '@/components/AppTour';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles, radius, useColors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Tab = { name: string; path: string; labelKey: string; on: IconName; off: IconName };

const TABS: Tab[] = [
  { name: 'index', path: '/', labelKey: 'tab.home', on: 'home', off: 'home-outline' },
  { name: 'scan', path: '/scan', labelKey: 'tab.scan', on: 'scan', off: 'scan-outline' },
  { name: 'history', path: '/history', labelKey: 'tab.history', on: 'time', off: 'time-outline' },
  { name: 'profile', path: '/profile', labelKey: 'tab.profile', on: 'person', off: 'person-outline' },
];

function tabForPath(pathname: string): string | null {
  if (pathname === '/' || pathname === '') {
    return 'index';
  }
  if (pathname.startsWith('/scan')) {
    return 'scan';
  }
  if (pathname.startsWith('/history')) {
    return 'history';
  }
  if (pathname.startsWith('/profile')) {
    return 'profile';
  }
  return null;
}

// Sariling tab bar. Hindi ito umaasa sa tab bar ng library, kaya laging
// nakikita ang mga icon at laging nasa ilalim ng lahat ng screen.
export function AppTabBar() {
  const colors = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();
  const [lastTab, setLastTab] = useState('index');
  // Iha-highlight ng mini tutorial (bagong user)
  const tourHistory = useTourTarget('tab-history');
  const tourProfile = useTourTarget('tab-profile');

  const current = tabForPath(pathname);
  // Tandaan ang huling tab (ina-update habang nagre-render, paraang inirerekomenda ng React)
  if (current && current !== lastTab) {
    setLastTab(current);
  }
  // Sa mga screen na hindi tab (result, guide, at iba pa), naka-highlight ang huling tab.
  const active = current ?? lastTab;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={[styles.inner, centered]}>
        {TABS.map((tab) => {
          const isActive = active === tab.name;
          const color = isActive ? colors.accent : colors.textMuted;
          const label = t(tab.labelKey);

          function onPress() {
            if (current === tab.name) {
              return;
            }
            router.navigate(tab.path as never);
          }

          return (
            <Pressable
              key={tab.name}
              ref={tab.name === 'history' ? tourHistory : tab.name === 'profile' ? tourProfile : undefined}
              onPress={onPress}
              style={styles.item}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: isActive }}
            >
              <View style={[styles.pill, isActive && styles.pillActive]}>
                <Ionicons name={isActive ? tab.on : tab.off} size={24} color={color} />
              </View>
              <Text
                style={[styles.label, { color }, isActive && styles.labelActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1.2}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  inner: { flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 2 },
  pill: {
    minWidth: 60,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: colors.accentTint },
  label: { fontSize: 12, fontWeight: '500', maxWidth: '100%' },
  labelActive: { fontWeight: '700' },
}));