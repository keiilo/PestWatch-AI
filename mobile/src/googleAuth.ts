import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

// ---------------------------------------------------------------------------------------
// Continue with Google (native Google Sign-In).
//
// Gumagana sa Android APK / development build. Wala ang native module sa Expo Go, kaya doon
// ay hindi ito inaabot (iniiwasang mag-crash ang app). Sa iPhone, kailangan ng sariling build
// at ng iOS client (GoogleService-Info.plist), kaya Android lang muna.
//
// EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: ang "Web client" ID sa Google Cloud / Firebase (eas.json).
// Ito rin ang GOOGLE_CLIENT_IDS sa backend .env, para tanggapin ng server ang token.
// ---------------------------------------------------------------------------------------

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || '';

export function isGoogleSignInAvailable(): boolean {
  return (
    Platform.OS === 'android' &&
    Constants.executionEnvironment !== ExecutionEnvironment.StoreClient &&
    WEB_CLIENT_ID.length > 0
  );
}

type GoogleModule = typeof import('@react-native-google-signin/google-signin');

// Kinukuha lang kapag kailangan (wala ang native module sa Expo Go)
function loadModule(): GoogleModule {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@react-native-google-signin/google-signin');
}

let configured = false;

/** Ipakita ang pagpili ng Google account; ibinabalik ang ID token, o null kapag kinansela */
export async function getGoogleIdToken(): Promise<string | null> {
  const { GoogleSignin, isSuccessResponse } = loadModule();
  if (!configured) {
    GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
    configured = true;
  }
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) {
    return null;
  }
  return response.data.idToken;
}

/** Sa logout: alisin ang Google session sa phone para makapili ulit ng account sa susunod */
export async function signOutGoogle(): Promise<void> {
  if (!isGoogleSignInAvailable()) return;
  try {
    await loadModule().GoogleSignin.signOut();
  } catch {
    // Walang Google session: ayos lang
  }
}
