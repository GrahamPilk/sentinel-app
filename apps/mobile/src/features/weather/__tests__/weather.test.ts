import { defaultTempUnit } from '@/features/preferences';

import {
  describeWeather,
  formatTemp,
  parseForecast,
  secondSeries,
  uvLabel,
  type Forecast,
} from '../logic/weather';

test('describeWeather folds WMO codes into plain words', () => {
  expect(describeWeather(0)).toEqual({ label: 'Clear', icon: 'sun.max' });
  expect(describeWeather(0, false).icon).toBe('moon.stars');
  expect(describeWeather(63).label).toBe('Rain');
  expect(describeWeather(81).label).toBe('Rain');
  expect(describeWeather(73).label).toBe('Snow');
  expect(describeWeather(96).label).toBe('Storms');
});

test('parseForecast turns columns into rows and starts at this hour', () => {
  const forecast = parseForecast(
    {
      current: {
        temperature_2m: 41.4,
        apparent_temperature: 36,
        weather_code: 3,
        is_day: 1,
        wind_speed_10m: 8,
      },
      hourly: {
        time: ['2026-12-13T13:00', '2026-12-13T14:00', '2026-12-13T15:00', '2026-12-13T16:00'],
        temperature_2m: [40, 41, 42, 43],
        weather_code: [3, 3, 61, 61],
      },
      daily: {
        time: ['2026-12-13', '2026-12-14'],
        temperature_2m_max: [44, 39],
        temperature_2m_min: [33, 30],
        weather_code: [61, 0],
        precipitation_probability_max: [80, null],
      },
    },
    new Date(2026, 11, 13, 14, 30),
    'Boston',
  );
  expect(forecast.hourly.map((h) => h.temp)).toEqual([41, 42, 43]);
  expect(forecast.daily[1]).toEqual({
    date: '2026-12-14',
    high: 39,
    low: 30,
    code: 0,
    rainChance: null,
  });
  expect(forecast.current.isDay).toBe(true);
  expect(forecast.place).toBe('Boston');
});

test('parseForecast refuses incomplete data', () => {
  expect(() => parseForecast({}, new Date(), null)).toThrow('incomplete');
});

test('formatTemp rounds', () => {
  expect(formatTemp(41.6)).toBe('42°');
  expect(formatTemp(NaN)).toBe('–');
});

test('defaultTempUnit', () => {
  expect(defaultTempUnit('en-US')).toBe('F');
  expect(defaultTempUnit('en-GB')).toBe('C');
  expect(defaultTempUnit('fr')).toBe('C');
});

const day = (code: number, hours: { uv?: number; rainChance?: number }[]): Forecast => ({
  place: null,
  current: { temp: 70, feelsLike: 70, code, isDay: true, wind: 3 },
  hourly: hours.map((h, i) => ({
    time: `2026-12-13T${String(10 + i).padStart(2, '0')}:00`,
    temp: 70,
    code,
    uv: h.uv ?? 0,
    rainChance: h.rainChance ?? 0,
  })),
  daily: [],
});

test('secondSeries shows rain when it may rain, UV when sunny, nothing otherwise', () => {
  expect(secondSeries(day(0, [{ uv: 2 }, { uv: 6, rainChance: 40 }]))).toBe('rain');
  expect(secondSeries(day(61, [{ uv: 7 }]))).toBe('rain');
  expect(secondSeries(day(0, [{ uv: 1 }, { uv: 5 }]))).toBe('uv');
  expect(secondSeries(day(3, [{ uv: 1 }, { rainChance: 10 }]))).toBeNull();
});

test('uvLabel uses the WHO bands', () => {
  expect(uvLabel(1)).toBe('Low');
  expect(uvLabel(5)).toBe('Moderate');
  expect(uvLabel(7)).toBe('High');
  expect(uvLabel(9)).toBe('Very high');
  expect(uvLabel(11)).toBe('Extreme');
});
