import type { IconName } from '@/design-system';

export type WeatherCondition = { label: string; icon: IconName };

/** WMO weather codes as Open-Meteo reports them, folded into a few plain words. */
export function describeWeather(code: number, isDay = true): WeatherCondition {
  if (code === 0) return { label: 'Clear', icon: isDay ? 'sun.max' : 'moon.stars' };
  if (code <= 2) return { label: 'Partly cloudy', icon: isDay ? 'cloud.sun' : 'cloud.moon' };
  if (code === 3) return { label: 'Cloudy', icon: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Fog', icon: 'cloud.fog' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'cloud.drizzle' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return { label: 'Rain', icon: 'cloud.rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: 'Snow', icon: 'cloud.snow' };
  if (code >= 95) return { label: 'Storms', icon: 'cloud.bolt.rain' };
  return { label: 'Mixed', icon: 'cloud' };
}

export type Forecast = {
  place: string | null;
  current: { temp: number; feelsLike: number; code: number; isDay: boolean; wind: number };
  hourly: { time: string; temp: number; code: number }[];
  daily: { date: string; high: number; low: number; code: number; rainChance: number | null }[];
};

type OpenMeteoResponse = {
  current?: {
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    is_day: number;
    wind_speed_10m: number;
  };
  hourly?: { time: string[]; temperature_2m: number[]; weather_code: number[] };
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
    precipitation_probability_max?: (number | null)[];
  };
};

/** Shapes Open-Meteo's column arrays into rows, and keeps only the next 24 hours. */
export function parseForecast(raw: OpenMeteoResponse, now: Date, place: string | null): Forecast {
  if (!raw.current || !raw.hourly || !raw.daily) throw new Error('Weather data was incomplete.');
  const { hourly, daily, current } = raw;
  // Hourly times are local wall-clock strings like 2026-12-13T15:00.
  const hourStart = new Date(now);
  hourStart.setMinutes(0, 0, 0);
  const rows = hourly.time.map((time, i) => ({
    time,
    temp: hourly.temperature_2m[i] ?? NaN,
    code: hourly.weather_code[i] ?? 0,
  }));
  const firstIndex = Math.max(
    0,
    rows.findIndex((r) => new Date(r.time).getTime() >= hourStart.getTime()),
  );
  return {
    place,
    current: {
      temp: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      code: current.weather_code,
      isDay: current.is_day === 1,
      wind: current.wind_speed_10m,
    },
    hourly: rows.slice(firstIndex, firstIndex + 24),
    daily: daily.time.map((date, i) => ({
      date,
      high: daily.temperature_2m_max[i] ?? NaN,
      low: daily.temperature_2m_min[i] ?? NaN,
      code: daily.weather_code[i] ?? 0,
      rainChance: daily.precipitation_probability_max?.[i] ?? null,
    })),
  };
}

export const formatTemp = (value: number) =>
  Number.isFinite(value) ? `${Math.round(value)}°` : '–';
