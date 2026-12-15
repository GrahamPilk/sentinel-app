import { credentialsProblem } from '../utils/validation';

describe('credentialsProblem', () => {
  it('asks for a real email', () => {
    expect(credentialsProblem('nope', 'longenough')).toBe('Enter a valid email.');
  });
  it('asks for a long enough password', () => {
    expect(credentialsProblem('a@b.co', 'short')).toMatch(/at least 8/);
  });
  it('accepts good input, trimming the email', () => {
    expect(credentialsProblem('  a@b.co ', 'longenough')).toBeNull();
  });
});
