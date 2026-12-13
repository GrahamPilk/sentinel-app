import { StyleSheet, View } from 'react-native';

import { colors, spacing, Text, TrendChart, type TrendSeries } from '@/design-system';

import { formatTemp, secondSeries, uvLabel, type Forecast } from '../logic/weather';

type WeatherChartProps = {
  forecast: Forecast;
  hours: number;
  height: number;
  /** Hour labels under the chart and a legend above it. */
  detailed?: boolean;
};

const hourLabel = (time: string) =>
  new Date(time).toLocaleTimeString(undefined, { hour: 'numeric' }).replace(' ', '').toLowerCase();

/**
 * Temperature as a line, plus what matters next to it: rain chance as bars when it may rain,
 * UV as a second line when it's sunny.
 */
export function WeatherChart({ forecast, hours, height, detailed }: WeatherChartProps) {
  const rows = forecast.hourly.slice(0, hours);
  const extra = secondSeries(forecast);
  const series: TrendSeries[] = [
    { values: rows.map((h) => h.temp), color: colors.fg, kind: 'area' },
  ];
  if (extra === 'rain') {
    series.unshift({
      values: rows.map((h) => h.rainChance),
      color: colors.rain,
      kind: 'bars',
      domain: [0, 100],
    });
  } else if (extra === 'uv') {
    const peak = Math.max(...rows.map((h) => h.uv));
    series.push({
      values: rows.map((h) => h.uv),
      color: colors.uv,
      kind: 'line',
      domain: [0, Math.max(8, peak)],
    });
  }

  const temps = rows.map((h) => h.temp);
  const peakRow = (key: 'uv' | 'rainChance') =>
    rows.reduce((best, h) => (h[key] > best[key] ? h : best), rows[0]!);
  const summary =
    extra === 'rain'
      ? `Rain ${peakRow('rainChance').rainChance}% at ${hourLabel(peakRow('rainChance').time)}`
      : extra === 'uv'
        ? `UV ${Math.round(peakRow('uv').uv)} ${uvLabel(peakRow('uv').uv)} at ${hourLabel(peakRow('uv').time)}`
        : null;

  if (rows.length === 0) return null;
  return (
    <View style={styles.wrap}>
      {detailed ? (
        <View style={styles.legend}>
          <Legend
            color={colors.fg}
            text={`Temp ${formatTemp(Math.min(...temps))}–${formatTemp(Math.max(...temps))}`}
          />
          {summary ? (
            <Legend color={extra === 'rain' ? colors.rain : colors.uv} text={summary} />
          ) : null}
        </View>
      ) : null}
      <TrendChart
        series={series}
        height={height}
        labels={detailed ? rows.map((h) => hourLabel(h.time)) : undefined}
        labelEvery={Math.max(1, Math.round(rows.length / 5))}
        accessibilityLabel={`Next ${rows.length} hours: ${formatTemp(Math.min(...temps))} to ${formatTemp(Math.max(...temps))}${summary ? `. ${summary}` : ''}`}
      />
      {!detailed && summary ? (
        <Text variant="label" tone="secondary" numberOfLines={1}>
          {summary}
        </Text>
      ) : null}
    </View>
  );
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text variant="label" tone="secondary" numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.xs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  swatch: { width: 8, height: 8, borderRadius: 4 },
});
