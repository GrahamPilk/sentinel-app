import { googleLoginHint } from '../oauth';

describe('googleLoginHint', () => {
  it('suggests the Google account you signed in to Sentinel with', () => {
    expect(googleLoginHint({ email: 'me@example.com', app_metadata: { provider: 'google' } })).toBe(
      'me@example.com',
    );
    expect(
      googleLoginHint({
        email: 'me@example.com',
        app_metadata: { providers: ['email', 'google'] },
      }),
    ).toBe('me@example.com');
  });
  it('suggests a Gmail address whatever you signed in with', () => {
    expect(googleLoginHint({ email: 'me@gmail.com', app_metadata: { provider: 'email' } })).toBe(
      'me@gmail.com',
    );
  });
  it('suggests nothing for other sign-ins or no user', () => {
    expect(
      googleLoginHint({ email: 'me@icloud.com', app_metadata: { provider: 'apple' } }),
    ).toBeNull();
    expect(googleLoginHint(null)).toBeNull();
    expect(googleLoginHint({ email: '', app_metadata: { provider: 'google' } })).toBeNull();
  });
});
