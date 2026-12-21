import {
  cleanMessage,
  failureFromStatus,
  failureLine,
  speakable,
  toBrainTurns,
  type NyxMessage,
} from '../logic/conversation';

const msg = (role: NyxMessage['role'], text: string, failed?: boolean): NyxMessage => ({
  id: `${role}-${text}`,
  role,
  text,
  at: 0,
  ...(failed ? { failed } : {}),
});

describe('toBrainTurns', () => {
  it('maps roles and keeps order', () => {
    expect(toBrainTurns([msg('you', 'hi'), msg('nyx', 'hey'), msg('you', 'plan?')])).toEqual([
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: 'hey' },
      { role: 'user', content: 'plan?' },
    ]);
  });

  it('drops failed replies and merges what is left on the same side', () => {
    expect(toBrainTurns([msg('you', 'a'), msg('nyx', 'oops', true), msg('you', 'b')])).toEqual([
      { role: 'user', content: 'a\n\nb' },
    ]);
  });

  it('starts and ends with the user when trimmed', () => {
    const many = Array.from({ length: 30 }, (_, i) => msg(i % 2 ? 'nyx' : 'you', String(i)));
    const turns = toBrainTurns([...many, msg('you', 'last')], 5);
    expect(turns[0]?.role).toBe('user');
    expect(turns[turns.length - 1]?.role).toBe('user');
    expect(turns.length).toBeLessThanOrEqual(5);
  });

  it('is empty when nothing was said', () => {
    expect(toBrainTurns([msg('nyx', 'hello')])).toEqual([]);
  });
});

describe('failures', () => {
  it('maps statuses', () => {
    expect(failureFromStatus(null)).toBe('offline');
    expect(failureFromStatus(404)).toBe('not_deployed');
    expect(failureFromStatus(402)).toBe('needs_pro');
    expect(failureFromStatus(429)).toBe('busy');
    expect(failureFromStatus(500)).toBe('unknown');
  });

  it('always has something to say', () => {
    for (const f of ['offline', 'not_deployed', 'needs_pro', 'busy', 'unknown'] as const) {
      expect(failureLine(f).length).toBeGreaterThan(10);
    }
  });
});

describe('text helpers', () => {
  it('cleans messages', () => {
    expect(cleanMessage('   ')).toBeNull();
    expect(cleanMessage(' hi ')).toBe('hi');
    expect(cleanMessage('x'.repeat(3000))?.length).toBe(2000);
  });

  it('strips markdown before reading aloud', () => {
    expect(speakable('**Do** the [thing](https://x.y)\n```js\ncode\n```')).toBe(
      'Do the thing (code on screen)',
    );
  });
});
