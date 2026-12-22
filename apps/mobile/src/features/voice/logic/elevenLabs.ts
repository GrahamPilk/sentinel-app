export type VoiceModel = { value: string; label: string; detail: string };

/** The same four Sentinel Code offers, best for talking first. */
export const MODELS: readonly VoiceModel[] = [
  { value: 'eleven_v4_turbo', label: 'v4 Turbo', detail: 'Best for talking' },
  { value: 'eleven_flash_v2_5', label: 'Flash v2.5', detail: 'As fast, about half the credits' },
  { value: 'eleven_v4', label: 'v4', detail: 'Most expressive, slower to start' },
  { value: 'eleven_multilingual_v2', label: 'Multilingual v2', detail: 'Steady, slower to start' },
];
export const DEFAULT_MODEL = MODELS[0]!.value;

export const isApiKey = (s: string) => /^[A-Za-z0-9_-]{20,200}$/.test(s);
export const isVoiceId = (s: string) => /^[A-Za-z0-9]{10,64}$/.test(s);
export const isModel = (s: string) => /^[a-z0-9_]{3,64}$/.test(s);

export type Voice = { id: string; name: string; detail: string };

/** ElevenLabs' voice page as the list shows it. Anything unexpected is left out. */
export function toVoices(page: unknown): Voice[] {
  const voices = (page as { voices?: unknown } | null)?.voices;
  if (!Array.isArray(voices)) return [];
  return voices.flatMap((v: { voice_id?: unknown; name?: unknown; labels?: unknown }) => {
    if (typeof v?.voice_id !== 'string') return [];
    const labels = (v.labels ?? {}) as Record<string, unknown>;
    const detail = ['accent', 'gender', 'age']
      .map((k) => labels[k])
      .filter((x): x is string => typeof x === 'string' && x !== '')
      .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
      .join(' · ');
    const name = typeof v.name === 'string' && v.name.trim() ? v.name.trim() : v.voice_id;
    return [{ id: v.voice_id, name, detail }];
  });
}

/** Why ElevenLabs didn't do it, in words you can act on. Its own text is never shown. */
const SAYS = {
  key: 'ElevenLabs refused your key.',
  permission: 'Your ElevenLabs key isn’t allowed to do that.',
  credits: 'Your ElevenLabs credits have run out.',
  voice: 'ElevenLabs can’t speak with that voice.',
  busy: 'ElevenLabs is busy.',
  offline: 'Couldn’t reach ElevenLabs.',
} as const;
export type Refusal = keyof typeof SAYS;

export class VoiceError extends Error {
  constructor(readonly why: Refusal) {
    super(SAYS[why]);
    this.name = 'VoiceError';
  }
  /** Asking again won't help until something changes. */
  get lasting(): boolean {
    return this.why !== 'busy' && this.why !== 'offline';
  }
}

export function refusal(status: number, detail: string): Refusal {
  if (status === 402 || /quota|credit/i.test(detail)) return 'credits';
  if (detail.includes('missing_permissions')) return 'permission';
  if (status === 401 || status === 403) return 'key';
  if (status === 429 || status >= 500) return 'busy';
  return 'voice';
}
