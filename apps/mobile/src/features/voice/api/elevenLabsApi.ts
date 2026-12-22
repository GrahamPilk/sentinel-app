import { fetch } from 'expo/fetch';

import { refusal, toVoices, VoiceError, type Voice } from '../logic/elevenLabs';

const API = 'https://api.elevenlabs.io';
/** A bad network must not leave Nyx silent for long before the iPhone's voice takes over. */
const TIMEOUT_MS = 8000;

type Init = { method?: string; headers?: Record<string, string>; body?: string };

/** One request with the key. Follows no redirect, so the key only ever goes to ElevenLabs. */
async function ask<T>(
  path: string,
  key: string,
  init: Init,
  read: (res: Response) => Promise<T>,
  signal?: AbortSignal,
): Promise<T> {
  const stop = new AbortController();
  const abort = () => stop.abort();
  const timer = setTimeout(abort, TIMEOUT_MS);
  signal?.addEventListener('abort', abort);
  try {
    const res = (await fetch(`${API}${path}`, {
      ...init,
      headers: { ...init.headers, 'xi-api-key': key },
      redirect: 'error',
      signal: stop.signal,
    })) as unknown as Response;
    if (!res.ok) throw new VoiceError(refusal(res.status, await res.text().catch(() => '')));
    return await read(res);
  } catch (e) {
    throw e instanceof VoiceError ? e : new VoiceError('offline');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

export async function fetchVoices(
  key: string,
  search = '',
  pageSize = 30,
): Promise<{ voices: Voice[]; more: boolean }> {
  const query = `page_size=${pageSize}${search ? `&search=${encodeURIComponent(search)}` : ''}`;
  const page = await ask(`/v2/voices?${query}`, key, {}, (res) => res.json() as Promise<unknown>);
  return {
    voices: toVoices(page),
    more: (page as { has_more?: unknown } | null)?.has_more === true,
  };
}

/** `text` in that voice, as an MP3. */
export function fetchSpeech(
  text: string,
  voice: { key: string; voiceId: string; model: string },
  signal: AbortSignal,
): Promise<Uint8Array> {
  return ask(
    `/v1/text-to-speech/${voice.voiceId}?output_format=mp3_44100_128`,
    voice.key,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, model_id: voice.model }),
    },
    async (res) => new Uint8Array(await res.arrayBuffer()),
    signal,
  );
}
