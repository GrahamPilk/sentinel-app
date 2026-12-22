/** Test-only: a code made the way Sentinel Code makes one (JSON, UTF-8, base64url). */
export function voiceCodeText(payload: unknown): string {
  const bytes = encodeURIComponent(JSON.stringify(payload)).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex as string, 16)),
  );
  const base64url = btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `sentinel-voice:1:${base64url}`;
}
