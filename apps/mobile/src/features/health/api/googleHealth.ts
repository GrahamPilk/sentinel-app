import { googleGrant } from '@/lib/google';

import {
  buildDays,
  dayKey,
  lastDayKeys,
  parseGoogleHrv,
  parseGoogleRestingHr,
  parseGoogleSleep,
  parseGoogleSteps,
  windowStart,
  type GooglePoint,
  type HealthDay,
} from '../logic/health';

/**
 * Google Health API (Fitbit, Pixel Watch and Google wearables), read only. These scopes are
 * "restricted": they work for test users now; a public launch needs Google's verification.
 */
export const GOOGLE_HEALTH_SCOPES = [
  'https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly',
  'https://www.googleapis.com/auth/googlehealth.sleep.readonly',
  'https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly',
];

export const googleHealth = googleGrant('sentinel.google.health', 'Google Health');

const BASE = 'https://health.googleapis.com/v4/users/me/dataTypes';

/** Every page of one data type's points that match the filter (capped, newest first). */
async function points(
  token: string,
  type: string,
  filter: string,
  pageSize: number,
  maxPages = 5,
): Promise<GooglePoint[]> {
  const out: GooglePoint[] = [];
  let pageToken = '';
  for (let page = 0; page < maxPages; page++) {
    const params = new URLSearchParams({ filter, pageSize: String(pageSize) });
    if (pageToken) params.set('pageToken', pageToken);
    const response = await fetch(`${BASE}/${type}/dataPoints?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 403)
      throw new Error('Google Health refused. Connect again in Settings.');
    if (!response.ok) throw new Error(`Google Health answered ${response.status}.`);
    const body = (await response.json()) as { dataPoints?: GooglePoint[]; nextPageToken?: string };
    out.push(...(body.dataPoints ?? []));
    pageToken = body.nextPageToken ?? '';
    if (!pageToken) break;
  }
  return out;
}

export async function fetchGoogleHealthDays(days: number): Promise<HealthDay[]> {
  const token = await googleHealth.accessToken();
  const now = new Date();
  const from = dayKey(windowStart(days, now));
  const [steps, sleep, resting, hrv] = await Promise.all([
    points(token, 'steps', `steps.interval.civil_start_time >= "${from}T00:00:00"`, 10000),
    points(token, 'sleep', `sleep.interval.civil_end_time >= "${from}T00:00:00"`, 25),
    points(token, 'daily-resting-heart-rate', `dailyRestingHeartRate.date >= "${from}"`, 100),
    points(
      token,
      'daily-heart-rate-variability',
      `dailyHeartRateVariability.date >= "${from}"`,
      100,
    ),
  ]);
  return buildDays(lastDayKeys(days, now), {
    steps: parseGoogleSteps(steps),
    sleep: parseGoogleSleep(sleep),
    restingHr: parseGoogleRestingHr(resting),
    hrv: parseGoogleHrv(hrv),
  });
}
