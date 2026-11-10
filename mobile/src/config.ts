import Constants from 'expo-constants';

// ---------------------------------------------------------------------------------------
// Saan kumokonekta ang app.
//
// 1. APK / build: itinatakda sa eas.json (EXPO_PUBLIC_API_URL at EXPO_PUBLIC_AI_URL).
//    Ito ang papalitan kapag nasa online server na ang backend at AI (hal. https://...).
// 2. Expo Go (development): kinukuha ang IP ng laptop mula sa Expo dev server.
// 3. Kung wala ang dalawa: FALLBACK_HOST.
// ---------------------------------------------------------------------------------------

// Palitan ng IPv4 address ng laptop (galing sa `ipconfig`) kung kailangan.
const FALLBACK_HOST = '192.168.1.28';

const API_PORT = 8000;
const AI_PORT = 8001;

function resolveHost(): string {
  // Halimbawa: "192.168.1.28:8081"
  const hostUri = Constants.expoConfig?.hostUri;

  if (hostUri) {
    const host = hostUri.split(':')[0];
    // Kapag tunnel (--tunnel), hindi IP ang host, kaya gagamitin ang FALLBACK_HOST.
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      return host;
    }
  }

  return FALLBACK_HOST;
}

// Tanggalin ang "/" sa dulo para hindi magdoble sa mga path
function clean(url: string | undefined): string | undefined {
  return url && url.trim() ? url.trim().replace(/\/+$/, '') : undefined;
}

export const API_URL = clean(process.env.EXPO_PUBLIC_API_URL) ?? `http://${resolveHost()}:${API_PORT}/api/v1`;
export const AI_URL = clean(process.env.EXPO_PUBLIC_AI_URL) ?? `http://${resolveHost()}:${AI_PORT}`;
