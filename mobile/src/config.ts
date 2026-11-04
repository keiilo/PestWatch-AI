import Constants from 'expo-constants';

// Pangalawang pagpipilian lang ito, kung hindi makuha ang IP mula sa Expo.
// Palitan ng IPv4 address ng laptop (galing sa `ipconfig`).
const FALLBACK_HOST = '192.168.1.13';

const API_PORT = 8000;

function resolveHost(): string {
  // Halimbawa: "192.168.1.13:8081"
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

export const API_URL = `http://${resolveHost()}:${API_PORT}/api/v1`;
export const AI_URL = `http://${resolveHost()}:8001`;