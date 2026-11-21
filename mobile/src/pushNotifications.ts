import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { api } from './api';
import { getCurrentLanguage } from './i18n/LanguageContext';
import { ensureNotificationPermission } from './phoneNotifications';

// ---------------------------------------------------------------------------------------
// Totoong PUSH notifications (dumarating kahit nakasara ang app).
//
// Kinukuha ang Expo push token ng phone at ipinapadala sa backend (POST /push-tokens) kasama ang
// wika ng app. Ang backend ang nagpapadala sa Expo Push API tuwing may bagong notification.
//
// Kailangan: EAS projectId sa app.json (`npx eas-cli init`). Kapag wala pa, nilalaktawan lang ito
// at gumagana pa rin ang local notifications. Sa Android, sa sariling build (APK) lang gumagana
// ang push (hindi sa Expo Go) at kailangan ng Firebase (FCM) credentials sa EAS.
// ---------------------------------------------------------------------------------------

let registeredToken: string | null = null;

/** true kapag naka-register ang phone sa push (para hindi madoble ang local na notification) */
export function isPushActive(): boolean {
  return registeredToken !== null;
}

function easProjectId(): string | undefined {
  const fromConfig = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
  return fromConfig ?? Constants.easConfig?.projectId ?? undefined;
}

/** I-register ang phone (o i-update ang wika). Tahimik na nagbabalik ng false kapag hindi puwede. */
export async function registerForPush(): Promise<boolean> {
  if (Platform.OS === 'web' || !Device.isDevice) {
    return false;
  }
  const projectId = easProjectId();
  if (!projectId) {
    return false;
  }
  if (!(await ensureNotificationPermission())) {
    return false;
  }
  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await api.post('/push-tokens', { token, locale: getCurrentLanguage(), platform: Platform.OS });
    registeredToken = token;
    return true;
  } catch {
    // Hal. Expo Go sa Android (walang remote push) o walang internet: local notifications na lang
    return false;
  }
}

/** Sa logout: tanggalin ang phone para hindi na makatanggap ng push ang account na ito */
export async function unregisterPush(): Promise<void> {
  const token = registeredToken;
  registeredToken = null;
  if (token) {
    await api.delete('/push-tokens', { data: { token }, timeout: 5000 }).catch(() => undefined);
  }
}
