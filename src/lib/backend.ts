import type { BackendClient } from '@aws-amplifygen3/backend-client-js';
import { readBackendConfig } from './backendConfig';
import type { Database } from './db.types';

export type Backend = BackendClient<Database>;

export const backendConfig = readBackendConfig(
  import.meta.env.AMPLIFY_BACKEND_URL,
  import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
);

export const backendConfigured = backendConfig !== null;

let client: Promise<Backend> | null = null;

/**
 * The one client for the page, created on first use. The SDK is a separate
 * chunk, and creating the client asks the backend for the session, so nothing
 * here runs on a plain visit: only when someone signs in, has signed in on this
 * phone before, returns from an email link, or opens results that may have
 * newer wording. A Basic-plan backend counts compute from each wake-up, and the
 * page works without it.
 */
export function backend(): Promise<Backend> | null {
  if (!backendConfig) return null;
  const { url, key } = backendConfig;
  client ??= import('@aws-amplifygen3/backend-client-js').then(({ createClient }) =>
    createClient<Database>(url, key, { db: { timeout: 15_000 } }),
  );
  return client;
}

/** True when the page was opened from a sign-in or verification email link. */
export function isAuthCallback(search: string): boolean {
  return /[?&]amplifygen3_(code|resume)=/u.test(search);
}
