/** What went wrong with sign-in, in words the app can say in Tamil and English. */
export type AuthProblem =
  | 'empty'
  | 'badEmail'
  | 'shortPassword'
  | 'wrongPassword'
  | 'exists'
  | 'notVerified'
  | 'tooMany'
  | 'network'
  | 'unknown';

export const MIN_PASSWORD = 8;

/**
 * Maps a Gen 3 auth error to a sentence key. Match on `code` and `status`,
 * never on `message`, which the backend translates
 * (aws-amplify references/backend-sdk-auth.md, backend-auth-signup-email.md).
 */
export function authProblem(error: { code?: string | null; status?: number | null } | null | undefined): AuthProblem | null {
  if (!error) return null;
  const code = (error.code ?? '').toUpperCase();
  if (error.status === 0) return 'network';
  if (code.includes('PASSWORD_TOO_SHORT') || code.includes('PASSWORD_TOO_LONG')) return 'shortPassword';
  if (code.includes('INVALID_EMAIL_OR_PASSWORD')) return 'wrongPassword';
  if (code === 'INVALID_EMAIL') return 'badEmail';
  if (code.includes('USER_ALREADY_EXISTS')) return 'exists';
  if (code.includes('EMAIL_NOT_VERIFIED')) return 'notVerified';
  if (error.status === 429 || code.includes('RATE_LIMIT')) return 'tooMany';
  if (code.includes('DATABASE_UNAVAILABLE') || code.includes('DATABASE_CONNECTION_LIMIT') || (error.status ?? 0) >= 500) {
    return 'network';
  }
  return 'unknown';
}

/** Checks the form before anything is sent. */
export function formProblem(email: string, password: string): AuthProblem | null {
  if (!email.trim() || !password) return 'empty';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email.trim())) return 'badEmail';
  if (password.length < MIN_PASSWORD) return 'shortPassword';
  return null;
}
