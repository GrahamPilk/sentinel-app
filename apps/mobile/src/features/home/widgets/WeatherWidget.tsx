import { StyleSheet, View } from 'react-native';

import { colors, Icon, spacing, Text } from '@/design-system';
import {
  describeWeather,
  formatTemp,
  useLocationAccess,
  useWeather,
  WeatherChart,
} from '@/features/weather';

import { Hint } from './Hint';
import type { WidgetProps } from './types';

/** Now on the left, the next 12 hours charted: temperature plus UV or rain chance. */
export function WeatherWidget({ size }: WidgetProps) {
  const access = useLocationAccess();
  const weather = useWeather();
  if (access.data !== 'granted') return <Hint title="Local weather" body="Tap to turn it on." />;
  if (!weather.data) {
    return <Hint title={weather.isError ? 'Weather is unavailable' : 'Checking the sky'} />;
  }
  const forecast = weather.data;
  const now = describeWeather(forecast.current.code, forecast.current.isDay);
  const today = forecast.daily[0];
  const wide = size !== 'small';

  return (
    <View style={[styles.wrap, wide && styles.wideWrap]}>
      <View style={[styles.now, wide && styles.nowWide]}>
        <View style={styles.tempRow}>
          <Text variant="data">{formatTemp(forecast.current.temp)}</Text>
          <Icon name={now.icon} size={20} color={colors.fg} />
        </View>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {now.label}
          {wide && forecast.place ? ` · ${forecast.place}` : ''}
        </Text>
        {wide && today ? (
          <Text variant="label" tone="faint">
            H {formatTemp(today.high)} L {formatTemp(today.low)}
          </Text>
        ) : null}
      </View>
      <View style={styles.chart}>
        <WeatherChart forecast={forecast} hours={12} height={wide ? 64 : 34} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'space-between', gap: spacing.xs },
  wideWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.lg },
  now: { gap: 2 },
  nowWide: { width: '34%' },
  tempRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chart: { flex: 1, justifyContent: 'flex-end' },
});
