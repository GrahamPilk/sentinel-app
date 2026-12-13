import { ScrollView, StyleSheet, View } from 'react-native';

import {
  Card,
  colors,
  Icon,
  radii,
  Screen,
  SegmentedControl,
  spacing,
  StatTile,
  Text,
} from '@/design-system';
import { usePreferences, type TempUnit } from '@/features/preferences';

import { LocationPrompt } from '../components/LocationPrompt';
import { useLocationAccess, useWeather } from '../hooks/useWeather';
import { WeatherChart } from '../components/WeatherChart';
import { describeWeather, formatTemp, uvLabel } from '../logic/weather';

const units = [
  { value: 'F', label: '°F' },
  { value: 'C', label: '°C' },
] as const;

export function WeatherScreen() {
  const access = useLocationAccess();
  const weather = useWeather();
  const { tempUnit, setTempUnit } = usePreferences();
  const forecast = weather.data;
  const now = forecast ? describeWeather(forecast.current.code, forecast.current.isDay) : null;
  const weekLow = Math.min(...(forecast?.daily.map((d) => d.low) ?? [0]));
  const weekHigh = Math.max(...(forecast?.daily.map((d) => d.high) ?? [1]));

  return (
    <Screen
      eyebrow={forecast?.place ?? 'Weather'}
      title={forecast && now ? `${formatTemp(forecast.current.temp)} ${now.label}` : 'Weather'}
      onRefresh={() => void weather.refetch()}
      refreshing={weather.isRefetching}
      right={
        <SegmentedControl<TempUnit> segments={units} value={tempUnit} onChange={setTempUnit} />
      }
    >
      {access.data !== 'granted' ? (
        <Card>
          <LocationPrompt />
        </Card>
      ) : weather.error ? (
        <Card>
          <Text tone="danger">{weather.error.message}</Text>
        </Card>
      ) : forecast ? (
        <>
          <View style={styles.tiles}>
            <StatTile label="Feels like" value={formatTemp(forecast.current.feelsLike)} />
            <StatTile
              label="UV now"
              value={String(Math.round(forecast.hourly[0]?.uv ?? 0))}
              hint={uvLabel(forecast.hourly[0]?.uv ?? 0)}
            />
            <StatTile
              label="Rain, 12h"
              value={`${Math.max(0, ...forecast.hourly.slice(0, 12).map((h) => h.rainChance))}%`}
              hint="Peak chance"
            />
            <StatTile
              label="Wind"
              value={String(Math.round(forecast.current.wind))}
              hint={tempUnit === 'F' ? 'mph' : 'km/h'}
            />
          </View>
          <Card label="Next 24 hours">
            <WeatherChart forecast={forecast} hours={24} height={120} detailed />
          </Card>
          <Card label="Hour by hour" flush>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hours}
            >
              {forecast.hourly.map((hour, index) => (
                <View key={hour.time} style={styles.hour}>
                  <Text variant="label" tone="secondary">
                    {index === 0
                      ? 'Now'
                      : new Date(hour.time).toLocaleTimeString(undefined, { hour: 'numeric' })}
                  </Text>
                  <Icon name={describeWeather(hour.code).icon} size={20} color={colors.fg} />
                  <Text variant="dataSmall">{formatTemp(hour.temp)}</Text>
                </View>
              ))}
            </ScrollView>
          </Card>
          <Card label="7 days" flush>
            {forecast.daily.map((day, index) => (
              <View key={day.date} style={[styles.day, index > 0 && styles.divider]}>
                <Text variant="bodyStrong" style={styles.dayName}>
                  {index === 0
                    ? 'Today'
                    : new Date(`${day.date}T12:00`).toLocaleDateString(undefined, {
                        weekday: 'short',
                      })}
                </Text>
                <Icon name={describeWeather(day.code).icon} size={18} color={colors.fg} />
                <Text variant="mono" tone="secondary" style={styles.rain}>
                  {day.rainChance ? `${day.rainChance}%` : ''}
                </Text>
                <Text variant="mono" tone="secondary" style={styles.temp}>
                  {formatTemp(day.low)}
                </Text>
                <RangeBar low={day.low} high={day.high} min={weekLow} max={weekHigh} />
                <Text variant="mono" style={styles.temp}>
                  {formatTemp(day.high)}
                </Text>
              </View>
            ))}
          </Card>
          <Text variant="caption" tone="faint">
            Weather by Open-Meteo.
          </Text>
        </>
      ) : null}
    </Screen>
  );
}

/** Where a day's low-high sits within the week's range. */
function RangeBar({
  low,
  high,
  min,
  max,
}: {
  low: number;
  high: number;
  min: number;
  max: number;
}) {
  const span = max - min || 1;
  return (
    <View style={styles.track}>
      <View
        style={[
          styles.range,
          { left: `${((low - min) / span) * 100}%`, right: `${((max - high) / span) * 100}%` },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  temp: { width: 34, textAlign: 'right' },
  track: { width: 84, height: 4, borderRadius: 2, backgroundColor: colors.line },
  range: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: radii.sm,
    backgroundColor: colors.muted,
  },
  hours: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.lg },
  hour: { alignItems: 'center', gap: spacing.sm, minWidth: 40 },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  dayName: { width: 56 },
  rain: { flex: 1, textAlign: 'right', color: colors.rain },
});
