import { StyleSheet, View } from 'react-native';

import { colors, Icon, spacing, Text } from '@/design-system';
import { describeWeather, formatTemp, useLocationAccess, useWeather } from '@/features/weather';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

export function WeatherWidget({ size }: WidgetProps) {
  const access = useLocationAccess();
  const weather = useWeather();
  if (access.data !== 'granted') return <Hint title="Local weather" body="Tap to turn it on." />;
  if (!weather.data) {
    return <Hint title={weather.isError ? 'Weather is unavailable' : 'Checking the sky'} />;
  }
  const { current, daily, hourly, place } = weather.data;
  const now = describeWeather(current.code, current.isDay);
  const today = daily[0];

  return (
    <View style={styles.wrap}>
      <View style={styles.now}>
        <View style={styles.flex}>
          <Text variant="data">{formatTemp(current.temp)}</Text>
          <Text variant="caption" tone="secondary" numberOfLines={1}>
            {now.label}
            {place ? ` · ${place}` : ''}
          </Text>
          {today ? (
            <Text variant="caption" tone="faint">
              H {formatTemp(today.high)} L {formatTemp(today.low)}
            </Text>
          ) : null}
        </View>
        <Icon name={now.icon} size={30} color={colors.fg} />
      </View>
      {size === 'wide' ? (
        <View style={styles.hours}>
          {hourly.slice(1, 6).map((h) => (
            <View key={h.time} style={styles.hour}>
              <Text variant="label" tone="faint">
                {new Date(h.time).toLocaleTimeString(undefined, { hour: 'numeric' })}
              </Text>
              <Icon name={describeWeather(h.code).icon} size={14} color={colors.muted} />
              <Text variant="caption">{formatTemp(h.temp)}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: spacing.lg },
  now: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  flex: { flex: 1 },
  hours: { flex: 1.3, flexDirection: 'row', justifyContent: 'space-between' },
  hour: { alignItems: 'center', gap: 3 },
});
