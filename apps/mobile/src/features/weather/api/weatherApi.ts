import * as Location from 'expo-location';

import type { TempUnit } from '@/features/preferences';

import { parseForecast, type Forecast } from '../logic/weather';

export type LocationAccess = 'granted' | 'denied' | 'undetermined';

export async function locationAccess(): Promise<LocationAccess> {
  const { status } = await Location.getForegroundPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

export async function askForLocation(): Promise<LocationAccess> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted' ? 'granted' : 'denied';
}

async function placeName(latitude: number, longitude: number): Promise<string | null> {
  try {
    const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
    return address?.city ?? address?.district ?? address?.region ?? null;
  } catch {
    return null;
  }
}

/**
 * Weather from Open-Meteo: free, no key, no account. Only the rounded location (about 1 km)
 * leaves the phone, to their forecast API.
 */
export async function fetchForecast(unit: TempUnit): Promise<Forecast> {
  const position =
    (await Location.getLastKnownPositionAsync({ maxAge: 30 * 60_000 })) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
  const latitude = Math.round(position.coords.latitude * 100) / 100;
  const longitude = Math.round(position.coords.longitude * 100) / 100;
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m',
    hourly: 'temperature_2m,weather_code,uv_index,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: unit === 'F' ? 'fahrenheit' : 'celsius',
    wind_speed_unit: unit === 'F' ? 'mph' : 'kmh',
  });
  const [response, place] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`),
    placeName(latitude, longitude),
  ]);
  if (!response.ok) throw new Error(`Weather is unavailable right now (${response.status}).`);
  return parseForecast(await response.json(), new Date(), place);
}
