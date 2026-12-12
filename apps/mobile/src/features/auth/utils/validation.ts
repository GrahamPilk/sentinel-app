export const MIN_PASSWORD_LENGTH = 8;

/** The first problem with the form, in plain words, or null when it can be sent. */
export function credentialsProblem(email: string, password: string): string | null {
  const trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid email.';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Passwords are at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}
