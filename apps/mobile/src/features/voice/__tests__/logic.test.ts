import { toClips } from '../logic/clips';
import { isModel, refusal, toVoices, VoiceError } from '../logic/elevenLabs';
import { readVoiceCode } from '../logic/voiceCode';
import { voiceCodeText as code } from '../logic/voiceCode.fixture';

const KEY = 'not_a_real_key_0123456789';
const NOW = 1_800_000_000_000;

describe('readVoiceCode', () => {
  const good = {
    k: KEY,
    v: 'madeUpVoiceAda1',
    n: 'Zoë ✨',
    m: 'eleven_flash_v2_5',
    e: NOW + 60_000,
  };

  it('reads the key, voice and model, accents and all', () => {
    expect(readVoiceCode(code(good), NOW)).toEqual({
      ok: true,
      code: {
        key: KEY,
        voiceId: 'madeUpVoiceAda1',
        voiceName: 'Zoë ✨',
        model: 'eleven_flash_v2_5',
      },
    });
  });

  it('takes a key without a voice, and a model it can’t use becomes the usual one', () => {
    expect(readVoiceCode(code({ ...good, v: '', m: '../x' }), NOW)).toEqual({
      ok: true,
      code: { key: KEY, voiceId: '', voiceName: '', model: 'eleven_v4_turbo' },
    });
  });

  it('refuses an expired code', () => {
    const read = readVoiceCode(code({ ...good, e: NOW - 1 }), NOW);
    expect(read).toEqual({ ok: false, reason: expect.stringMatching(/expired/) });
  });

  it.each([
    'https://example.com',
    'sentinel-voice:2:abc',
    'sentinel-voice:1:%%%',
    code({ ...good, k: 'short' }),
    code({ ...good, e: 'later' }),
    code([]),
    code(null),
  ])('refuses %s', (text) => {
    expect(readVoiceCode(text, NOW).ok).toBe(false);
  });
});

describe('toClips', () => {
  it('starts with a short clip, then longer ones, and loses nothing', () => {
    const text = Array.from({ length: 12 }, (_, i) => `Sentence number ${i} is about this long.`);
    const clips = toClips(text.join(' '));
    expect(clips[0]!.length).toBeLessThan(90);
    expect(clips.length).toBeLessThan(6);
    expect(clips.join(' ')).toBe(text.join(' '));
  });
  it('doesn’t split a number, and cuts a run without a full stop at a space', () => {
    expect(toClips('You ran 3.5 miles.')).toEqual(['You ran 3.5 miles.']);
    const run = Array.from({ length: 300 }, () => 'word').join(' ');
    const clips = toClips(run);
    expect(Math.max(...clips.map((c) => c.length))).toBeLessThanOrEqual(600);
    expect(clips.join(' ')).toBe(run);
  });
  it('has nothing to say for nothing', () => {
    expect(toClips('  ')).toEqual([]);
  });
});

describe('ElevenLabs answers', () => {
  it('lists voices with what tells them apart', () => {
    expect(
      toVoices({
        voices: [
          { voice_id: 'a', name: ' Ada ', labels: { accent: 'british', gender: 'female' } },
          { voice_id: 'b', name: null },
          { name: 'no id' },
        ],
      }),
    ).toEqual([
      { id: 'a', name: 'Ada', detail: 'British · Female' },
      { id: 'b', name: 'b', detail: '' },
    ]);
    expect(toVoices({ detail: 'nope' })).toEqual([]);
  });
  it('tells what would fail again from what might not', () => {
    const why = (status: number, detail = '') => new VoiceError(refusal(status, detail));
    expect(why(401).lasting).toBe(true);
    expect(why(401, '{"status":"quota_exceeded"}').message).toMatch(/credits/);
    expect(refusal(401, '{"status":"missing_permissions"}')).toBe('permission');
    expect(why(429).lasting).toBe(false);
    expect(why(503).lasting).toBe(false);
    expect(why(404).why).toBe('voice');
  });
  it('only takes model names that can’t reach outside their field', () => {
    expect(isModel('eleven_v4')).toBe(true);
    expect(isModel('../v4')).toBe(false);
  });
});
