import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Avatar } from '@/components/Avatar';
import { ChoiceSheet } from '@/components/ChoiceSheet';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TextField } from '@/components/TextField';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

// "My Account": dito binabago ang pangalan, larawan, barangay at numero ng telepono.
export default function AccountScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [name, setName] = useState(user?.name ?? '');
  const [barangay, setBarangay] = useState(user?.barangay ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  // Kapag nagbago ang user (halimbawa pagkatapos mag-save), i-update ang mga field.
  // Ginagawa habang nagre-render (paraang inirerekomenda ng React), hindi sa useEffect.
  const [shownUser, setShownUser] = useState(user);
  if (user !== shownUser) {
    setShownUser(user);
    setName(user?.name ?? '');
    setBarangay(user?.barangay ?? '');
    setPhone(user?.phone ?? '');
  }

  const dirty =
    photoUri !== null ||
    name.trim() !== (user?.name ?? '') ||
    barangay.trim() !== (user?.barangay ?? '') ||
    phone.trim() !== (user?.phone ?? '');

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/profile');
    }
  }

  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      appAlert(t('profile.cameraNeeded'), t('profile.cameraNeededMsg'));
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
    setPhotoOpen(true);
  }

  // Hintayin munang magsara ang modal bago buksan ang camera o gallery (kailangan sa iPhone)
  function choosePhotoSource(source: string) {
    setTimeout(source === 'camera' ? takePhoto : pickPhoto, 350);
  }

  async function save() {
    if (!name.trim()) {
      appAlert(t('profile.nameRequired'), t('profile.nameRequiredMsg'));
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
      appAlert(t('profile.saved'), t('profile.savedMsg'));
    } catch (e) {
      appAlert(t('profile.couldNotSave'), errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('profile.account')} onBack={goBack} help={t('help.profile')} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.container, centered]} keyboardShouldPersistTaps="handled">
          <Pressable
            style={styles.avatarWrap}
            onPress={changePhoto}
            accessibilityRole="button"
            accessibilityLabel={`${t('profile.photoTitle')}. ${t('profile.change')}`}
          >
            <Avatar uri={photoUri ?? user?.avatar_url} name={name} size={96} />
            <View style={styles.camera}>
              <Ionicons name="camera" size={16} color={colors.white} />
            </View>
          </Pressable>
          {/* 44px na tap area para sa "Change photo" */}
          <Pressable
            style={styles.changeButton}
            onPress={changePhoto}
            accessibilityRole="button"
            accessibilityLabel={t('profile.change')}
            hitSlop={4}
          >
            <Text style={styles.changeText}>{t('profile.change')}</Text>
          </Pressable>

          <TextField
            label={t('field.fullName')}
            icon="person-outline"
            value={name}
            onChangeText={setName}
            placeholder={t('field.fullNamePh')}
            autoCapitalize="words"
          />

          {/* Kamukha ng ibang field, pero read-only (may lock icon). */}
          <View style={styles.emailWrap} accessible accessibilityLabel={`${t('profile.email')}: ${user?.email ?? ''}`}>
            <Text style={styles.emailLabel}>{t('profile.email')}</Text>
            <View style={styles.emailField}>
              <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
              <Text style={styles.emailValue} numberOfLines={1}>
                {user?.email}
              </Text>
              <Ionicons name="lock-closed-outline" size={16} color={colors.textMuted} />
            </View>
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

          <View style={styles.gap} />
          <AppButton title={t('profile.save')} onPress={save} loading={saving} disabled={!dirty} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Pagpili ng larawan: parehong disenyo ng Language at Appearance */}
      <ChoiceSheet
        visible={photoOpen}
        title={t('profile.photoTitle')}
        hint={t('profile.photoChoose')}
        choices={[
          { value: 'camera', label: t('profile.take'), icon: 'camera-outline' },
          { value: 'gallery', label: t('profile.gallery'), icon: 'images-outline' },
        ]}
        selected=""
        onSelect={choosePhotoSource}
        onClose={() => setPhotoOpen(false)}
      />
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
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
    changeButton: {
      alignSelf: 'center',
      minHeight: TOUCH_TARGET,
      justifyContent: 'center',
      paddingHorizontal: 12,
      marginTop: 4,
      marginBottom: 12,
    },
    changeText: { color: colors.accent, fontSize: 14, fontWeight: '600' },
    // Parehong sukat at istilo ng TextField
    emailWrap: { marginBottom: 16 },
    emailLabel: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
    emailField: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.field,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: 14,
      minHeight: 52,
    },
    emailValue: { flex: 1, fontSize: 15, color: colors.textMuted },
    gap: { height: 4 },
  })
);
