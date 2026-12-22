import { checkBug, productLabel, statusLabel, toBugReport } from '../logic/bugs';

describe('bug reports', () => {
  it('needs a real description, trimmed, under the limit', () => {
    expect(checkBug('  broken ')).toEqual({ ok: false, reason: expect.stringMatching(/more/) });
    expect(checkBug('  The dock vanished after I rotated the phone. ')).toEqual({
      ok: true,
      body: 'The dock vanished after I rotated the phone.',
    });
    expect(checkBug('x'.repeat(4001)).ok).toBe(false);
  });

  it('reads rows defensively', () => {
    const r = toBugReport({
      id: 'a',
      product: 'talos',
      body: 'Crash',
      status: 'fixed',
      created_at: '2026-12-21T10:00:00Z',
    });
    expect(r).toEqual({
      id: 'a',
      product: 'talos',
      body: 'Crash',
      status: 'fixed',
      createdAt: '2026-12-21T10:00:00Z',
    });
    expect(toBugReport({ product: 'other', status: 'weird' })).toMatchObject({
      product: 'sentinel_app',
      status: 'new',
    });
  });

  it('labels products and statuses in plain words', () => {
    expect(productLabel('sentinel_code')).toBe('Sentinel Code');
    expect(statusLabel('wont_fix')).toBe("Won't fix");
    expect(statusLabel('new')).toBe('Sent');
  });
});
