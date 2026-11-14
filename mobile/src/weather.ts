import * as Location from 'expo-location';

// ---------------------------------------------------------------------------------------
// Panahon para sa Home screen, mula sa Open-Meteo, o sa wttr.in kapag hindi ito maabot
// (parehong libre at walang API key).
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
const OPEN_METEO_TIMEOUT_MS = 5000;
const WTTR_TIMEOUT_MS = 8000;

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

// JSON na may limitasyon sa oras (AbortController)
async function getJson(url: string, ms: number): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Weather ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// 1) Open-Meteo
async function fromOpenMeteo(latitude: number, longitude: number): Promise<Omit<Weather, 'place'>> {
  const current = (
    await getJson(
      'https://api.open-meteo.com/v1/forecast' +
        `?latitude=${latitude.toFixed(3)}&longitude=${longitude.toFixed(3)}` +
        '&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=auto',
      OPEN_METEO_TIMEOUT_MS
    )
  ).current;
  return {
    temperature: Math.round(current.temperature_2m),
    humidity: Math.round(current.relative_humidity_2m),
    kind: kindFor(Number(current.weather_code)),
    isDay: current.is_day === 1,
  };
}

// WorldWeatherOnline code (ginagamit ng wttr.in) -> uri ng panahon
function kindForWwo(code: number): WeatherKind {
  if (code === 113) return 'clear';
  if (code === 116) return 'partly';
  if (code === 119 || code === 122) return 'cloudy';
  if ([143, 248, 260].includes(code)) return 'fog';
  if ([200, 386, 389, 392, 395].includes(code)) return 'storm';
  return code >= 176 ? 'rain' : 'cloudy';
}

// 2) Backup: wttr.in (libre, walang API key) kapag hindi maabot ang Open-Meteo
async function fromWttr(latitude: number, longitude: number): Promise<Omit<Weather, 'place'>> {
  const c = (await getJson(`https://wttr.in/${latitude.toFixed(3)},${longitude.toFixed(3)}?format=j1`, WTTR_TIMEOUT_MS))
    .current_condition[0];
  const hour = new Date().getHours();
  return {
    temperature: Math.round(Number(c.temp_C)),
    humidity: Math.round(Number(c.humidity)),
    kind: kindForWwo(Number(c.weatherCode)),
    isDay: hour >= 6 && hour < 18,
  };
}

export async function fetchWeather(): Promise<Weather> {
  const { latitude, longitude, place } = await position();
  // Open-Meteo muna; kapag down, mabagal o naka-block sa network, ang wttr.in
  try {
    return { ...(await fromOpenMeteo(latitude, longitude)), place };
  } catch {
    return { ...(await fromWttr(latitude, longitude)), place };
  }
}
