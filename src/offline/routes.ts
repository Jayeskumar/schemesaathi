/**
 * Offline rules for the service worker, kept free of browser globals so they
 * can be tested. Imported by src/offline/sw.ts and scripts/build-sw.mjs.
 */

export const CACHE_PREFIX = 'schemesaathi-';
export const SHELL = '/index.html';

/** Never precached: the worker itself, source maps, dotfiles, Vite's manifest folder. */
const SKIP = [/(^|\/)sw\.js$/, /\.map$/, /(^|\/)\./, /^\.vite\//, /\.ts$/];

/** The site's files as URL paths, sorted, without what must not be cached. */
export function precacheList(files: string[]): string[] {
  const urls = files
    .map((file) => file.replace(/\\/g, '/').replace(/^\.?\/+/, ''))
    .filter((file) => file.length > 0 && !SKIP.some((pattern) => pattern.test(file)))
    .map((file) => `/${file}`)
    .sort();
  if (!urls.includes(SHELL)) throw new Error(`precache list has no ${SHELL}`);
  return [...new Set(urls)];
}

/** Asset paths a page loads directly: its scripts, styles, preloads and icons. */
export function referencedAssets(html: string): string[] {
  const found = new Set<string>();
  for (const match of html.matchAll(/(?:src|href)\s*=\s*["'](\/assets\/[^"'?#]+)["']/g)) {
    if (match[1]) found.add(match[1]);
  }
  return [...found].sort();
}

export type CachePlan = {
  /** Fetched at install: every page and public file, and the assets those pages load. */
  precache: string[];
  /** Cached the first time they are used: the sign-in library and its parts, loaded only on demand. */
  lazy: string[];
};

/**
 * Splits the build so a first visit on mobile data downloads only what the
 * pages need; the optional sign-in chunks are cached when first used.
 */
export function cachePlan(urls: string[], pages: string[]): CachePlan {
  const needed = new Set(pages.flatMap(referencedAssets));
  const precache = urls.filter((url) => !url.startsWith('/assets/') || needed.has(url));
  const lazy = urls.filter((url) => url.startsWith('/assets/') && !needed.has(url));
  const missing = [...needed].filter((url) => !urls.includes(url));
  if (missing.length > 0) throw new Error(`pages load files that are not in the build: ${missing.join(', ')}`);
  return { precache, lazy };
}

/** A short version that changes whenever any precached file changes. */
export function cacheVersion(entries: { url: string; hash: string }[]): string {
  let hash = 0x811c9dc5;
  const text = [...entries]
    .sort((a, b) => a.url.localeCompare(b.url))
    .map((entry) => `${entry.url}:${entry.hash}`)
    .join('\n');
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function cacheName(version: string): string {
  return `${CACHE_PREFIX}${version}`;
}

/** Old caches of this app to delete once a new worker takes over. Other apps' caches are left alone. */
export function staleCaches(names: string[], current: string): string[] {
  return names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== current);
}

export type RequestInfo = { url: string; method: string; mode: string };

export type Route =
  /** Answer from the cache, falling back to the network. */
  | { kind: 'cache'; key: string }
  /** A hashed file loaded on demand: the cache, else the network, kept for next time. */
  | { kind: 'runtime'; key: string }
  /** A page that is not precached: the network, then the app shell when offline. */
  | { kind: 'page'; fallback: string }
  /** Leave it to the browser: the backend, other sites, non-GET requests, the worker itself. */
  | { kind: 'network' };

export function routeRequest(
  request: RequestInfo,
  origin: string,
  precached: ReadonlySet<string>,
  lazy: ReadonlySet<string> = new Set(),
): Route {
  if (request.method !== 'GET') return { kind: 'network' };
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return { kind: 'network' };
  }
  if (url.origin !== origin) return { kind: 'network' };
  const path = url.pathname;
  if (path === '/sw.js') return { kind: 'network' };

  if (request.mode === 'navigate') {
    // Query strings (a sign-in callback, a share link) and hashes use the same page.
    if (path === '/' || path === SHELL) return { kind: 'cache', key: SHELL };
    if (precached.has(path)) return { kind: 'cache', key: path };
    if (precached.has(`${path}.html`)) return { kind: 'cache', key: `${path}.html` };
    return { kind: 'page', fallback: SHELL };
  }
  if (precached.has(path)) return { kind: 'cache', key: path };
  if (lazy.has(path)) return { kind: 'runtime', key: path };
  return { kind: 'network' };
}
