export type BackendConfig = { url: string; key: string };

const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * The Gen 3 backend URL and publishable key, inlined by Vite at build time
 * (vite.config.ts `define`). Both are safe in browser code: the key only grants
 * the anon role, and row level security protects the rows
 * (aws-amplify references/backend-sdk-client.md).
 *
 * Returns null when either is missing, so a build with no backend (local
 * development, CI, a fork) runs as the on-phone app and never calls out.
 */
export function readBackendConfig(url: string | undefined, key: string | undefined): BackendConfig | null {
  const cleanUrl = url?.trim() ?? '';
  const cleanKey = key?.trim() ?? '';
  if (!cleanUrl || !cleanKey) return null;
  let parsed: URL;
  try {
    parsed = new URL(cleanUrl);
  } catch {
    return null;
  }
  const secure = parsed.protocol === 'https:' || (parsed.protocol === 'http:' && loopback.has(parsed.hostname));
  if (!secure || parsed.username || parsed.password) return null;
  return { url: cleanUrl.replace(/\/+$/u, ''), key: cleanKey };
}

/** The origin to allow in the page's Content-Security-Policy connect-src. */
export function backendOrigin(config: BackendConfig | null): string | null {
  return config ? new URL(config.url).origin : null;
}
