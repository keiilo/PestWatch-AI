import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, useColors } from '@/theme';
import { fetchWeather, Weather, WeatherKind } from '@/weather';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function iconFor(kind: WeatherKind, isDay: boolean): IconName {
  switch (kind) {
    case 'clear':
      return isDay ? 'sunny' : 'moon';
    case 'partly':
      return isDay ? 'partly-sunny' : 'cloudy-night';
    case 'rain':
      return 'rainy';
    case 'storm':
      return 'thunderstorm';
    default:
      return 'cloudy';
  }
}

// Lokasyon at kasalukuyang panahon sa iisang linya, sa ilalim ng pagbati sa Home screen.
// Kapag hindi makuha ang panahon, ang `fallback` ang ipinapakita.
export function WeatherCard({ fallback = null }: { fallback?: React.ReactNode }) {
  const styles = useStyles();
  const c = useColors();
  const { t } = useLanguage();
  const [weather, setWeather] = useState<Weather | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchWeather()
      .then((w) => active && setWeather(w))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return <>{fallback}</>;
  }
  if (!weather) {
    return <ActivityIndicator color={c.accent} style={styles.loader} />;
  }

  const condition = t(`weather.${weather.kind}`);
  const iconColor = weather.kind === 'clear' && weather.isDay ? '#F5A524' : c.accent;

  return (
    <View style={styles.row} accessible accessibilityLabel={`${weather.place}. ${weather.temperature}°C, ${condition}`}>
      {weather.place ? (
        <>
          <Ionicons name="location" size={15} color={c.accent} />
          <Text style={styles.place} numberOfLines={1}>
            {weather.place}
          </Text>
          <Text style={styles.dot}>·</Text>
        </>
      ) : null}
      <Ionicons name={iconFor(weather.kind, weather.isDay)} size={16} color={iconColor} />
      <Text style={styles.weather} numberOfLines={1}>
        {weather.temperature}°C · {condition}
      </Text>
    </View>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    loader: { alignSelf: 'flex-start' },
    // Iisang linya: lokasyon · panahon
    row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    place: { fontSize: 14, color: colors.textMuted, flexShrink: 1 },
    dot: { fontSize: 14, color: colors.textMuted },
    weather: { fontSize: 14, color: colors.textMuted, flexShrink: 0 },
  })
);
