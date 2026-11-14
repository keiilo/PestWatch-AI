import * as Location from 'expo-location';

// ---------------------------------------------------------------------------------------
// Panahon para sa Home screen, mula sa Open-Meteo (libre, walang API key).
// Lokasyon: GPS ng phone kapag pinayagan; kung hindi, ang MinSU (Oriental Mindoro).
// ---------------------------------------------------------------------------------------

const FALLBACK = { latitude: 13.1772, longitude: 121.2767, place: 'Oriental Mindoro' };

export type WeatherKind = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'storm';

export type Weather = {
  temperature: number;
  humidity: number;
  kind: WeatherKind;
  isDay: boolean;
  place: string;
};

// WMO weather code -> uri ng panahon (https://open-meteo.com/en/docs)
function kindFor(code: number): WeatherKind {
  if (code === 0) return 'clear';
  if (code <= 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 95) return 'storm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  return 'cloudy';
}

// Pinakamatagal na hihintayin bago sumuko (para hindi maiwang naglo-load ang Home)
const GPS_TIMEOUT_MS = 6000;
const GEOCODE_TIMEOUT_MS = 3000;
const WEATHER_TIMEOUT_MS = 8000;

// Ibalik ang resulta ng promise, o `fallback` kapag lumampas sa oras
function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise
      .then((v) => resolve(v))
      .catch(() => resolve(fallback))
      .finally(() => clearTimeout(timer));
  });
}

async function position(): Promise<{ latitude: number; longitude: number; place: string }> {
  try {
    let { granted, canAskAgain } = await Location.getForegroundPermissionsAsync();
    if (!granted && canAskAgain) {
      ({ granted } = await Location.requestForegroundPermissionsAsync());
    }
    if (!granted) {
      return FALLBACK;
    }
    // Huling alam na lokasyon muna (mabilis); kung wala, kunin ang bago pero may limitasyon sa oras
    const pos =
      (await withTimeout(Location.getLastKnownPositionAsync({ maxAge: 60 * 60 * 1000 }), 2000, null)) ??
      (await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), GPS_TIMEOUT_MS, null));
    if (!pos) {
      // Mahina ang GPS (hal. nasa loob ng bahay): ang default na lugar na lang
      return FALLBACK;
    }
    const { latitude, longitude } = pos.coords;
    // Walang pangalan ng lugar kapag pumalya o natagalan: ang panahon na lang ang ipapakita
    const addr = await withTimeout(
      Location.reverseGeocodeAsync({ latitude, longitude }).then((list) => list[0] ?? null),
      GEOCODE_TIMEOUT_MS,
      null
    );
    const place = addr?.city || addr?.subregion || addr?.region || '';
    return { latitude, longitude, place };
  } catch {
    return FALLBACK;
  }
}

export async function fetchWeather(): Promise<Weather> {
  const { latitude, longitude, place } = await position();
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${latitude.toFixed(3)}&longitude=${longitude.toFixed(3)}` +
    '&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=auto';
  // Kapag mabagal o walang internet: ihinto pagkalipas ng ilang segundo (subtitle na lang ang lalabas)
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEATHER_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    throw new Error(`Weather ${res.status}`);
  }
  const current = (await res.json()).current;
  return {
    temperature: Math.round(current.temperature_2m),
    humidity: Math.round(current.relative_humidity_2m),
    kind: kindFor(Number(current.weather_code)),
    isDay: current.is_day === 1,
    place,
  };
}
