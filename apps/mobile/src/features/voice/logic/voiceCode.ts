import { DEFAULT_MODEL, isApiKey, isModel, isVoiceId } from './elevenLabs';

/** What Sentinel Code puts in front of its code (its ADR 0051). Other QR codes are ignored. */
const PREFIX = 'sentinel-voice:1:';

export type VoiceCode = { key: string; voiceId: string; voiceName: string; model: string };
export type ScannedCode = { ok: true; code: VoiceCode } | { ok: false; reason: string };

/** UTF-8 out of base64url, without needing TextDecoder. */
function decode(base64url: string): string {
  const bytes = atob(base64url.replace(/-/g, '+').replace(/_/g, '/'));
  return decodeURIComponent(
    Array.from(bytes, (c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''),
  );
}

/** Reads the QR code Sentinel Code shows. It carries the key, so a late one is refused. */
export function readVoiceCode(text: string, now = Date.now()): ScannedCode {
  if (!text.startsWith(PREFIX))
    return { ok: false, reason: 'That isn’t a voice code from Sentinel Code.' };
  const broken = { ok: false, reason: 'That code didn’t read right. Show a new one.' } as const;
  let raw: { k?: unknown; v?: unknown; n?: unknown; m?: unknown; e?: unknown } | null;
  try {
    raw = JSON.parse(decode(text.slice(PREFIX.length))) as typeof raw;
  } catch {
    return broken;
  }
  if (!raw || typeof raw.k !== 'string' || !isApiKey(raw.k) || typeof raw.e !== 'number')
    return broken;
  if (raw.e < now)
    return {
      ok: false,
      reason: 'That code has expired. Press New code in Sentinel Code.',
    };
  const voiceId = typeof raw.v === 'string' && isVoiceId(raw.v) ? raw.v : '';
  return {
    ok: true,
    code: {
      key: raw.k,
      voiceId,
      voiceName: voiceId && typeof raw.n === 'string' ? raw.n.slice(0, 100) : '',
      model: typeof raw.m === 'string' && isModel(raw.m) ? raw.m : DEFAULT_MODEL,
    },
  };
}
