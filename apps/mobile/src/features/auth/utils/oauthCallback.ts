/** What the OAuth redirect back into the app carries. */
export type OAuthCallback = { code: string | null; error: string | null };

/**
 * Reads the PKCE code, or the provider's error, from the URL Supabase redirects to after a
 * web sign-in (Google). Supabase puts them in the query string, and some errors in the hash.
 */
export function readOAuthCallback(url: string): OAuthCallback {
  const queryStart = url.indexOf('?');
  const hashStart = url.indexOf('#');
  const query =
    queryStart === -1
      ? ''
      : url.slice(queryStart + 1, hashStart > queryStart ? hashStart : undefined);
  const hash = hashStart === -1 ? '' : url.slice(hashStart + 1);
  const params = new URLSearchParams(query);
  const hashParams = new URLSearchParams(hash);
  const read = (key: string) => params.get(key) ?? hashParams.get(key);
  return {
    code: read('code'),
    error: read('error_description') ?? read('error'),
  };
}
