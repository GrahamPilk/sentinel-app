import { readOAuthCallback } from '../utils/oauthCallback';

describe('readOAuthCallback', () => {
  it('reads the PKCE code from the query string', () => {
    expect(readOAuthCallback('sentinel://auth/callback?code=abc-123')).toEqual({
      code: 'abc-123',
      error: null,
    });
  });

  it('reads the code from an Expo Go style URL', () => {
    expect(readOAuthCallback('exp://192.168.1.5:8081/--/auth/callback?code=xyz').code).toBe('xyz');
  });

  it('prefers the readable error description, in the query or the hash', () => {
    expect(
      readOAuthCallback(
        'sentinel://auth/callback?error=access_denied&error_description=User+denied',
      ).error,
    ).toBe('User denied');
    expect(readOAuthCallback('sentinel://auth/callback#error=server_error').error).toBe(
      'server_error',
    );
  });

  it('returns nothing for a bare redirect', () => {
    expect(readOAuthCallback('sentinel://auth/callback')).toEqual({ code: null, error: null });
  });
});
