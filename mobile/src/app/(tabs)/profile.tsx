import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Avatar } from '@/components/Avatar';
import { LanguageSheet } from '@/components/LanguageSheet';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TextField } from '@/components/TextField';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { LANGUAGES } from '@/i18n/translations';
import { centered } from '@/layout';
import { colors, radius } from '@/theme';

export default function ProfileScreen() {
  const { user, updateUser, logout } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();

  const [name, setName] = useState(user?.name ?? '');
  const [barangay, setBarangay] = useState(user?.barangay ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  // Kapag nagbago ang user (halimbawa pagkatapos mag-save), i-update ang mga field.
  useEffect(() => {
    setName(user?.name ?? '');
    setBarangay(user?.barangay ?? '');
    setPhone(user?.phone ?? '');
  }, [user]);

  const dirty =
    photoUri !== null ||
    name.trim() !== (user?.name ?? '') ||
    barangay.trim() !== (user?.barangay ?? '') ||
    phone.trim() !== (user?.phone ?? '');

  const languageName = LANGUAGES.find((l) => l.code === language)?.name ?? '';

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t('profile.cameraNeeded'), t('profile.cameraNeededMsg'));
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  function changePhoto() {
    Alert.alert(t('profile.photoTitle'), t('profile.photoChoose'), [
      { text: t('profile.take'), onPress: takePhoto },
      { text: t('profile.gallery'), onPress: pickPhoto },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  }

  async function save() {
    if (!name.trim()) {
      Alert.alert(t('profile.nameRequired'), t('profile.nameRequiredMsg'));
      return;
    }

    const form = new FormData();
    form.append('name', name.trim());
    form.append('barangay', barangay.trim());
    form.append('phone', phone.trim());
    if (photoUri) {
      form.append('avatar', {
        uri: photoUri,
        name: 'avatar.jpg',
        type: 'image/jpeg',
      } as unknown as Blob);
    }

    setSaving(true);
    try {
      const res = await api.post('/me', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(res.data.data);
      setPhotoUri(null);
      Alert.alert(t('profile.saved'), t('profile.savedMsg'));
    } catch (e) {
      Alert.alert(t('profile.couldNotSave'), errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('profile.title')} onBack={goBack} help={t('help.profile')} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.container, centered]} keyboardShouldPersistTaps="handled">
          <Pressable style={styles.avatarWrap} onPress={changePhoto} accessibilityLabel={t('profile.change')}>
            <Avatar uri={photoUri ?? user?.avatar_url} name={name} size={96} />
            <View style={styles.camera}>
              <Ionicons name="camera" size={16} color={colors.white} />
            </View>
          </Pressable>
          <Text
            style={styles.changeText}
            onPress={changePhoto}
            accessibilityRole="button"
            accessibilityLabel={t('profile.change')}
          >
            {t('profile.change')}
          </Text>

          <TextField
            label={t('field.fullName')}
            icon="person-outline"
            value={name}
            onChangeText={setName}
            placeholder={t('field.fullNamePh')}
            autoCapitalize="words"
          />

          <View style={styles.emailBox}>
            <Text style={styles.emailLabel}>{t('profile.email')}</Text>
            <Text style={styles.emailValue}>{user?.email}</Text>
          </View>

          <TextField
            label={t('profile.barangay')}
            icon="location-outline"
            value={barangay}
            onChangeText={setBarangay}
            placeholder={t('profile.barangayPh')}
            autoCapitalize="words"
          />

          <TextField
            label={t('profile.phone')}
            icon="call-outline"
            value={phone}
            onChangeText={setPhone}
            placeholder={t('profile.phonePh')}
            keyboardType="phone-pad"
          />

          <Pressable style={styles.languageRow} onPress={() => setLangOpen(true)} accessibilityRole="button">
            <Ionicons name="language-outline" size={20} color={colors.primary} />
            <Text style={styles.languageLabel}>{t('profile.language')}</Text>
            <Text style={styles.languageValue}>{languageName}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <AppButton title={t('profile.save')} onPress={save} loading={saving} disabled={!dirty} />
          <View style={styles.gap} />
          <AppButton title={t('profile.logout')} variant="outline" icon="log-out-outline" onPress={logout} />
        </ScrollView>
      </KeyboardAvoidingView>

      <LanguageSheet visible={langOpen} onClose={() => setLangOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  avatarWrap: { alignSelf: 'center', marginTop: 8 },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeText: {
    alignSelf: 'center',
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 20,
  },
  emailBox: {
    backgroundColor: colors.field,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  emailLabel: { fontSize: 12, color: colors.textMuted },
  emailValue: { fontSize: 15, color: colors.text, marginTop: 2 },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    minHeight: 52,
    marginBottom: 20,
  },
  languageLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  languageValue: { fontSize: 14, color: colors.accent, fontWeight: '600' },
  gap: { height: 12 },
});