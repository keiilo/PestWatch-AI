import { Ionicons } from '@expo/vector-icons';
import { isAxiosError } from 'axios';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appAlert } from '@/components/AppDialog';
import { api } from '@/api';
import { predictImage } from '@/aiApi';
import { AppButton } from '@/components/AppButton';
import { Callout } from '@/components/Callout';
import { PhotoCard } from '@/components/PhotoCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Tip } from '@/components/Tip';
import { errorMessage } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { centered } from '@/layout';
import { card, colors, makeStyles, radius, screenPadding, text, useColors } from '@/theme';

// Mas malaking preview ng napiling larawan (mas kita ang detalye bago i-analyze)
const SCAN_PHOTO_HEIGHT = 400;

type Mode = 'camera' | 'selected' | 'warning' | 'analyzing';

export default function ScanScreen() {
  const colors = useColors();
  const styles = useStyles();
  const router = useRouter();
  const { t } = useLanguage();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>('camera');
  const [imageUri, setImageUri] = useState<string | null>(null);
  // Isang Idempotency-Key bawat larawan: kapag inulit ang pag-upload ng parehong larawan
  // (hal. nag-timeout ang mabagal na net), hindi gagawa ang server ng dobleng scan
  const uploadKey = useRef<{ uri: string; key: string } | null>(null);
  // Bukas lang ang camera habang nakikita ang screen na ito. Kapag naiwang bukas ang camera
  // ng screen na nasa likod, itim ang lalabas sa bagong bukas na camera.
  const [focused, setFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setMode('camera');
      setImageUri(null);
      setFocused(true);

      return () => setFocused(false);
    }, [])
  );

  function retake() {
    setImageUri(null);
    setMode('camera');
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  async function capture() {
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        setImageUri(photo.uri);
        setMode('selected');
      }
    } catch {
      appAlert(t('scan.cameraError'), t('scan.cameraErrorMsg'));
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
    if (!imageUri) return;

    setMode('analyzing');

    let aiPrediction = '';
    let aiConfidence = '';

    // 1. AI classification using FastAPI
    try {
      const aiResult = await predictImage(imageUri);

      aiPrediction = aiResult.prediction;
      aiConfidence = String(aiResult.confidence_percent);
    } catch (e) {
      appAlert(
        'AI Prediction Failed',
        errorMessage(e),
      );
    }

    // 2. Existing Laravel scan creation
    const form = new FormData();

    form.append('image', {
      uri: imageUri,
      name: 'scan.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);

    if (uploadKey.current?.uri !== imageUri) {
      uploadKey.current = {
        uri: imageUri,
        key: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      };
    }

    try {
      const res = await api.post('/scans', form, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Idempotency-Key': uploadKey.current.key,
        },
      });

      router.replace({
        pathname: '/result',
        params: {
          id: String(res.data.data.id),
          aiPrediction,
          aiConfidence,
        },
      });
    } catch (e) {
      if (
        isAxiosError(e) &&
        e.response?.status === 422 &&
        Array.isArray(e.response.data?.errors) &&
        e.response.data.errors.some((err: { source?: string }) => err.source === 'quality')
      ) {
        setMode('warning');
        return;
      }

      setMode('selected');

      appAlert(
        t('scan.couldNot'),
        errorMessage(e),
      );
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('scan.title')} onBack={goBack} help={t('help.scan')} />

      {/* Sa camera mode, sakto sa screen ang laman (flexGrow), kaya walang scroll. */}
      <ScrollView
        contentContainerStyle={[styles.container, centered, mode === 'camera' && styles.fill]}
        bounces={mode !== 'camera'}
      >
        <Text style={styles.subtitle}>{t('scan.subtitle')}</Text>

        {mode === 'camera' ? (
          <>
            {permission?.granted ? (
              <View style={styles.cameraWrap}>
                {focused ? (
                  <CameraView ref={cameraRef} style={styles.camera} facing="back" />
                ) : (
                  <View style={styles.camera} />
                )}
                <View style={styles.label}>
                  <Text style={styles.labelText}>{t('photo.label')}</Text>
                </View>
                <View style={[styles.corner, styles.tl]} />
                <View style={[styles.corner, styles.tr]} />
                <View style={[styles.corner, styles.bl]} />
                <View style={[styles.corner, styles.br]} />
                <View style={styles.hint}>
                  <Text style={styles.hintText}>{t('scan.hint')}</Text>
                </View>
              </View>
            ) : (
              <View style={styles.permission}>
                <Ionicons name="camera-outline" size={36} color={colors.primary} />
                <Text style={styles.permissionText}>
                  {permission ? t('scan.allowText') : t('scan.checking')}
                </Text>
                {permission ? <AppButton title={t('scan.allowButton')} onPress={requestPermission} /> : null}
              </View>
            )}

            {permission?.granted ? (
              <Pressable
                style={styles.shutterOuter}
                onPress={capture}
                accessibilityRole="button"
                accessibilityLabel={t('scan.shutter')}
                accessibilityHint={t('scan.hint')}
              >
                <View style={styles.shutterInner}>
                  <Ionicons name="camera" size={26} color={colors.white} />
                </View>
              </Pressable>
            ) : null}

            <AppButton title={t('scan.gallery')} icon="image-outline" variant="outline" onPress={pickFromGallery} />
            <Tip icon="sunny-outline" text={t('scan.tip')} />
          </>
        ) : null}

        {mode === 'selected' && imageUri ? (
          <>
            <PhotoCard uri={imageUri} height={SCAN_PHOTO_HEIGHT} />
            <Callout tone="success" icon="checkmark-circle-outline" text={t('scan.ready')} />

            <AppButton title={t('scan.analyze')} icon="scan-outline" onPress={analyze} />
            <AppButton title={t('scan.retake')} icon="refresh-outline" variant="outline" onPress={retake} />
            <Tip icon="sunny-outline" text={t('scan.tip')} />
          </>
        ) : null}

        {mode === 'warning' && imageUri ? (
          <>
            <PhotoCard uri={imageUri} height={SCAN_PHOTO_HEIGHT} />
            <Callout tone="warning" icon="warning-outline" text={t('scan.warning')} />
            <AppButton title={t('scan.retake')} icon="refresh-outline" onPress={retake} />
            <AppButton title={t('scan.gallery')} icon="image-outline" variant="outline" onPress={pickFromGallery} />
          </>
        ) : null}

        {mode === 'analyzing' && imageUri ? (
          <>
            <PhotoCard uri={imageUri} height={SCAN_PHOTO_HEIGHT} />
            <View style={styles.analyzing} accessibilityLiveRegion="polite" accessibilityRole="progressbar">
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.analyzingTitle}>{t('scan.analyzing')}</Text>
              <Text style={styles.analyzingText}>{t('scan.wait')}</Text>
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const CORNER = 28;

const useStyles = makeStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: screenPadding,
  subtitle: { ...text.body, color: colors.textMuted },
  // Camera mode: punuin ang screen nang eksakto (walang scroll).
  fill: { flexGrow: 1 },
  // Malapad na camera (8px na lang ang gilid) na pumupuno sa natitirang taas ng screen.
  cameraWrap: {
    flex: 1,
    minHeight: 260,
    marginHorizontal: -12,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  camera: { flex: 1 },
  label: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  labelText: { fontSize: 12, fontWeight: '600', color: colors.accent },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: colors.white },
  // Porsyento para sumunod ang frame sa laki ng camera.
  tl: { top: '12%', left: '10%', borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  tr: { top: '12%', right: '10%', borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  bl: { bottom: '14%', left: '10%', borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  br: { bottom: '14%', right: '10%', borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  hint: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
    maxWidth: '90%',
  },
  hintText: { color: colors.white, fontSize: 12, textAlign: 'center' },
  permission: {
    flex: 1,
    minHeight: 260,
    marginHorizontal: -12,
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
  // Status card (nagsusuri): may kulay pero pareho ang hugis ng ibang card
  analyzing: {
    ...card,
    backgroundColor: colors.primaryTint,
    borderColor: colors.primaryTint,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  analyzingTitle: { ...text.section, textAlign: 'center' },
  analyzingText: { ...text.caption, textAlign: 'center' },
}));
