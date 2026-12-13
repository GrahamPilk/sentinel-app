import { ScrollView, StyleSheet, View } from 'react-native';

import { Card, colors, Icon, Screen, SegmentedControl, spacing, Text } from '@/design-system';
import { usePreferences, type TempUnit } from '@/features/preferences';

import { LocationPrompt } from '../components/LocationPrompt';
import { useLocationAccess, useWeather } from '../hooks/useWeather';
import { describeWeather, formatTemp } from '../logic/weather';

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
          <Text tone="secondary">
            Feels like {formatTemp(forecast.current.feelsLike)} · wind{' '}
            {Math.round(forecast.current.wind)} {tempUnit === 'F' ? 'mph' : 'km/h'}
          </Text>
          <Card label="Next 24 hours" flush>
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
                <Text variant="mono" tone="secondary">
                  {formatTemp(day.low)}
                </Text>
                <Text variant="mono">{formatTemp(day.high)}</Text>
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

const styles = StyleSheet.create({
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
  rain: { flex: 1, textAlign: 'right' },
});
