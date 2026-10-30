import { Ionicons } from '@expo/vector-icons';
import { isAxiosError } from 'axios';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { api } from '@/api';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { PhotoCard } from '@/components/PhotoCard';
import { Tip } from '@/components/Tip';
import { errorMessage } from '@/context/AuthContext';
import { colors, radius } from '@/theme';

type Mode = 'camera' | 'selected' | 'warning' | 'analyzing';

const PARTS = [
  { value: 'leaf', label: 'Leaf' },
  { value: 'stem', label: 'Stem' },
  { value: 'fruit', label: 'Fruit' },
  { value: 'whole', label: 'Whole plant' },
];

export default function ScanScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>('camera');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [part, setPart] = useState<string | null>(null);

  // Pagbalik sa tab na ito, magsimula ulit sa camera.
  useFocusEffect(
    useCallback(() => {
      setMode('camera');
      setImageUri(null);
      setPart(null);
    }, [])
  );

  function retake() {
    setImageUri(null);
    setMode('camera');
  }

  async function capture() {
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        setImageUri(photo.uri);
        setMode('selected');
      }
    } catch {
      Alert.alert('Camera error', 'Could not take the photo. Please try again.');
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setMode('selected');
    }
  }

  async function analyze() {
    if (!imageUri) {
      return;
    }

    const form = new FormData();
    form.append('image', {
      uri: imageUri,
      name: 'scan.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);
    if (part) {
      form.append('plant_part', part);
    }

    setMode('analyzing');
    try {
      const res = await api.post('/scans', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      router.push({ pathname: '/result', params: { id: String(res.data.data.id) } });
    } catch (e) {
      if (isAxiosError(e) && e.response?.status === 422 && e.response.data?.errors?.quality) {
        setMode('warning');
        return;
      }
      setMode('selected');
      Alert.alert('Could not analyze', errorMessage(e));
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <Text style={styles.subtitle}>Take a clear photo of your eggplant plant, leaf, or fruit.</Text>

      {mode === 'camera' ? (
        <>
          {permission?.granted ? (
            <View style={styles.cameraWrap}>
              <CameraView ref={cameraRef} style={styles.camera} facing="back" />
              <View style={styles.label}>
                <Text style={styles.labelText}>Eggplant · Talong</Text>
              </View>
              <View style={[styles.corner, styles.tl]} />
              <View style={[styles.corner, styles.tr]} />
              <View style={[styles.corner, styles.bl]} />
              <View style={[styles.corner, styles.br]} />
              <View style={styles.hint}>
                <Text style={styles.hintText}>Keep your eggplant inside the frame</Text>
              </View>
            </View>
          ) : (
            <View style={styles.permission}>
              <Ionicons name="camera-outline" size={36} color={colors.primary} />
              <Text style={styles.permissionText}>
                {permission ? 'Allow camera access to take a photo of your eggplant.' : 'Checking camera access...'}
              </Text>
              {permission ? <AppButton title="Allow camera" onPress={requestPermission} /> : null}
            </View>
          )}

          {permission?.granted ? (
            <Pressable style={styles.shutterOuter} onPress={capture}>
              <View style={styles.shutterInner}>
                <Ionicons name="camera" size={26} color={colors.white} />
              </View>
            </Pressable>
          ) : null}

          <AppButton title="Upload from Gallery" icon="image-outline" variant="outline" onPress={pickFromGallery} />
          <Tip icon="sunny-outline" text="Use a clear, well-lit photo for better results." />
        </>
      ) : null}

      {mode === 'selected' && imageUri ? (
        <>
          <PhotoCard uri={imageUri} height={300} />
          <Callout tone="success" icon="checkmark-circle-outline" text="Photo selected. Ready to analyze." />

          <Text style={styles.partLabel}>Which part is it? (optional)</Text>
          <View style={styles.chips}>
            {PARTS.map((p) => {
              const active = part === p.value;
              return (
                <Pressable
                  key={p.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setPart(active ? null : p.value)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <AppButton title="Analyze Photo" icon="scan-outline" onPress={analyze} />
          <AppButton title="Retake Photo" icon="refresh-outline" variant="outline" onPress={retake} />
          <Tip icon="sunny-outline" text="Use a clear, well-lit photo for better results." />
        </>
      ) : null}

      {mode === 'warning' && imageUri ? (
        <>
          <PhotoCard uri={imageUri} height={300} />
          <Callout
            tone="warning"
            icon="warning-outline"
            text="Your photo may be too dark or blurry. Please take another photo."
          />
          <AppButton title="Retake Photo" icon="refresh-outline" onPress={retake} />
          <AppButton title="Upload from Gallery" icon="image-outline" variant="outline" onPress={pickFromGallery} />
        </>
      ) : null}

      {mode === 'analyzing' && imageUri ? (
        <>
          <PhotoCard uri={imageUri} height={300} />
          <View style={styles.analyzing}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.analyzingTitle}>Analyzing your eggplant photo...</Text>
            <Text style={styles.analyzingText}>Please wait a moment while we take a closer look.</Text>
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const CORNER = 28;

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  subtitle: { fontSize: 14, color: colors.textMuted },
  cameraWrap: { height: 340, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#000' },
  camera: { flex: 1 },
  label: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.white,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  labelText: { fontSize: 12, fontWeight: '600', color: colors.accent },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: colors.white },
  tl: { top: 50, left: 36, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  tr: { top: 50, right: 36, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  bl: { bottom: 56, left: 36, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  br: { bottom: 56, right: 36, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  hint: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  hintText: { color: colors.white, fontSize: 12 },
  permission: {
    height: 240,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  permissionText: { fontSize: 14, color: colors.text, textAlign: 'center' },
  shutterOuter: {
    alignSelf: 'center',
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text },
  chipTextActive: { color: colors.white, fontWeight: '600' },
  analyzing: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  analyzingTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  analyzingText: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },
});