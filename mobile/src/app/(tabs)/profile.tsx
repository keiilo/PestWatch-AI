import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { Avatar } from '@/components/Avatar';
import { ChoiceSheet } from '@/components/ChoiceSheet';
import { LanguageSheet } from '@/components/LanguageSheet';
import { LogoutDialog } from '@/components/LogoutDialog';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { LANGUAGES } from '@/i18n/translations';
import { centered } from '@/layout';
import { colors, makeStyles, radius, useColors, useTheme } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// Isang hilera sa menu: icon, pamagat, (opsyonal na value) at arrow.
function MenuRow({
  icon,
  label,
  value,
  danger,
  onPress,
}: {
  icon: IconName;
  label: string;
  value?: string;
  danger?: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}: ${value}` : label}
    >
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Ionicons name={icon} size={22} color={danger ? colors.dangerText : colors.primary} />
      </View>
      <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const styles = useStyles();
  const { user, logout } = useAuth();
  const { t, language } = useLanguage();
  const { appearance, setAppearance } = useTheme();
  const router = useRouter();
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const languageName = LANGUAGES.find((l) => l.code === language)?.name ?? '';

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  function contactOffice() {
    appAlert(t('office.title'), t('office.body'));
  }

  // Magtanong muna bago mag-logout, para hindi ito mapindot nang hindi sinasadya.
  const [logoutOpen, setLogoutOpen] = useState(false);
  function confirmLogout() {
    setLogoutOpen(true);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('profile.title')} onBack={goBack} />
      <ScrollView contentContainerStyle={[styles.container, centered]}>
        {/* Larawan, pangalan at email */}
        <Pressable
          style={styles.head}
          onPress={() => router.push('/profile-account')}
          accessibilityRole="button"
          accessibilityLabel={`${user?.name ?? ''}. ${t('profile.account')}`}
        >
          <Avatar uri={user?.avatar_url} name={user?.name ?? ''} size={104} />
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.sub}>{user?.email}</Text>
          {user?.barangay ? (
            <Text style={styles.sub}>
              {t('profile.barangay')}: {user.barangay}
            </Text>
          ) : null}
        </Pressable>

        <View style={styles.menu}>
          <MenuRow icon="person-outline" label={t('profile.account')} onPress={() => router.push('/profile-account')} />
          <MenuRow
            icon="language-outline"
            label={t('profile.language')}
            value={languageName}
            onPress={() => setLangOpen(true)}
          />
          <MenuRow
            icon="contrast-outline"
            label={t('profile.appearance')}
            value={t(`appearance.${appearance}`)}
            onPress={() => setThemeOpen(true)}
          />
          <MenuRow icon="help-circle-outline" label={t('profile.help')} onPress={() => router.push('/profile-help')} />
          <MenuRow icon="call-outline" label={t('profile.contact')} onPress={contactOffice} />
          <MenuRow icon="log-out-outline" label={t('profile.logout')} danger onPress={confirmLogout} />
        </View>
      </ScrollView>

      <LanguageSheet visible={langOpen} onClose={() => setLangOpen(false)} />
      <LogoutDialog
        visible={logoutOpen}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={async () => {
          await logout();
          setLogoutOpen(false);
        }}
      />
      {/* Kapareho ng disenyo ng Language */}
      <ChoiceSheet
        visible={themeOpen}
        title={t('profile.appearance')}
        choices={[
          { value: 'system', label: t('appearance.system'), icon: 'phone-portrait-outline' },
          { value: 'light', label: t('appearance.light'), icon: 'sunny-outline' },
          { value: 'dark', label: t('appearance.dark'), icon: 'moon-outline' },
        ]}
        selected={appearance}
        onSelect={(v) => setAppearance(v as 'system' | 'light' | 'dark')}
        onClose={() => setThemeOpen(false)}
      />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    container: { padding: 20, paddingBottom: 40 },
    head: { alignItems: 'center', marginTop: 4, marginBottom: 24 },
    name: { fontSize: 22, fontWeight: '700', color: colors.text, marginTop: 14 },
    sub: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
    // Parehong istilo ng mga row sa Pest Guide (card na may border, 44px na bilog na icon)
    menu: { gap: 12 },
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
    pressed: { opacity: 0.85 },
    rowIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowIconDanger: { backgroundColor: colors.dangerBg },
    rowLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
    rowLabelDanger: { color: colors.dangerText },
    rowValue: { fontSize: 14, color: colors.textMuted },
  })
);
