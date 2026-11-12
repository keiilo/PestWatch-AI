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

async function position(): Promise<{ latitude: number; longitude: number; place: string }> {
  try {
    let { granted, canAskAgain } = await Location.getForegroundPermissionsAsync();
    if (!granted && canAskAgain) {
      ({ granted } = await Location.requestForegroundPermissionsAsync());
    }
    if (!granted) {
      return FALLBACK;
    }
    const pos =
      (await Location.getLastKnownPositionAsync({ maxAge: 60 * 60 * 1000 })) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
    const { latitude, longitude } = pos.coords;
    let place = '';
    try {
      const [addr] = await Location.reverseGeocodeAsync({ latitude, longitude });
      place = addr?.city || addr?.subregion || addr?.region || '';
    } catch {
      // Walang pangalan ng lugar: ang panahon na lang ang ipapakita
    }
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
  const res = await fetch(url);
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
