import type { Scheme } from '../data/scheme';
import type { Localized } from '../data/text';

/**
 * Newer catalog wording from the backend, applied with care.
 *
 * - Only text changes: names, headlines, summaries, simpler words, benefits,
 *   where to go, cautions and the "confirm this figure" note. The match rules,
 *   categories, benefit types and papers stay the tested copy in the app.
 * - A changed official link is used only when it stays on the bundled host or
 *   on a government host (.gov.in, .nic.in). A hijacked editor account cannot
 *   point a family at a look-alike site.
 * - A phone checks at most once a day, and only from the results screen, so
 *   the Basic-plan backend is not woken by every visit. The last good copy is
 *   kept on the phone and works offline.
 */

export const CATALOG_CACHE_KEY = 'schemesaathi.catalog.v1';
export const CHECK_EVERY_MS = 24 * 60 * 60 * 1000;

export type RemoteRow = { scheme_key: string; catalog_version: number; payload: unknown };

export type CachedCatalog = {
  checkedAt: number;
  metaUpdatedAt: string | null;
  /** Remote wording that passed the checks, by scheme id. */
  wording: Scheme[];
};

const MAX_TEXT = 1200;

function isLocalized(value: unknown, required = true): value is Localized {
  if (value === undefined && !required) return true;
  if (!value || typeof value !== 'object') return false;
  const text = value as Record<string, unknown>;
  return (
    typeof text.en === 'string' &&
    typeof text.ta === 'string' &&
    text.en.trim().length > 0 &&
    text.ta.trim().length > 0 &&
    text.en.length <= MAX_TEXT &&
    text.ta.length <= MAX_TEXT
  );
}

/** The shape check for a payload from the schemes table. */
export function isRemoteScheme(value: unknown): value is Scheme {
  if (!value || typeof value !== 'object') return false;
  const scheme = value as Partial<Scheme>;
  return (
    typeof scheme.id === 'string' &&
    typeof scheme.applyUrl === 'string' &&
    typeof scheme.sourceUrl === 'string' &&
    (scheme.certainty === 'cited' || scheme.certainty === 'partial') &&
    isLocalized(scheme.name) &&
    isLocalized(scheme.headline) &&
    isLocalized(scheme.summary) &&
    isLocalized(scheme.plain) &&
    isLocalized(scheme.whereToGo) &&
    isLocalized(scheme.sourceLabel) &&
    isLocalized(scheme.uncertainty, false) &&
    isLocalized(scheme.caution, false) &&
    Array.isArray(scheme.benefits) &&
    scheme.benefits.length > 0 &&
    scheme.benefits.length <= 12 &&
    scheme.benefits.every((benefit) => isLocalized(benefit)) &&
    (scheme.certainty !== 'partial' || isLocalized(scheme.uncertainty))
  );
}

function hostOf(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

/** True for an https link on the bundled link's host, or on a government host. */
export function isTrustedLink(url: string, bundledUrl: string): boolean {
  const host = hostOf(url);
  if (!host) return false;
  if (host === hostOf(bundledUrl)) return true;
  return host.endsWith('.gov.in') || host.endsWith('.nic.in');
}

/** The bundled scheme with the remote wording on top, keeping everything the rules depend on. */
export function mergeWording(bundled: Scheme, remote: Scheme): Scheme {
  return {
    ...bundled,
    name: remote.name,
    headline: remote.headline,
    summary: remote.summary,
    plain: remote.plain,
    benefits: remote.benefits,
    whereToGo: remote.whereToGo,
    sourceLabel: remote.sourceLabel,
    certainty: remote.certainty,
    uncertainty: remote.uncertainty,
    caution: remote.caution,
    applyUrl: isTrustedLink(remote.applyUrl, bundled.applyUrl) ? remote.applyUrl : bundled.applyUrl,
    sourceUrl: isTrustedLink(remote.sourceUrl, bundled.sourceUrl) ? remote.sourceUrl : bundled.sourceUrl,
  };
}

/** Rows that pass: a known scheme, a catalog version at least the bundled one, a payload that checks out. */
export function acceptRows(rows: RemoteRow[], bundled: ReadonlyMap<string, Scheme>, bundledVersion: number): Scheme[] {
  const accepted: Scheme[] = [];
  for (const row of rows) {
    const base = bundled.get(row.scheme_key);
    if (!base || row.catalog_version < bundledVersion) continue;
    if (!isRemoteScheme(row.payload) || row.payload.id !== row.scheme_key) continue;
    accepted.push(row.payload);
  }
  return accepted;
}

/** The copy the screen shows: bundled schemes, with accepted wording merged in. */
export function applyWording(bundled: ReadonlyMap<string, Scheme>, wording: Scheme[]): { copy: Map<string, Scheme>; changed: number } {
  const copy = new Map(bundled);
  let changed = 0;
  for (const remote of wording) {
    const base = bundled.get(remote.id);
    if (!base) continue;
    const merged = mergeWording(base, remote);
    if (JSON.stringify(merged) !== JSON.stringify(base)) changed += 1;
    copy.set(remote.id, merged);
  }
  return { copy, changed };
}

export function isDue(cache: CachedCatalog | null, now: number): boolean {
  return !cache || now - cache.checkedAt >= CHECK_EVERY_MS || cache.checkedAt > now;
}

export function readCache(storage: Pick<Storage, 'getItem'> | undefined): CachedCatalog | null {
  try {
    const raw = storage?.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedCatalog>;
    if (typeof parsed.checkedAt !== 'number' || !Array.isArray(parsed.wording)) return null;
    return {
      checkedAt: parsed.checkedAt,
      metaUpdatedAt: typeof parsed.metaUpdatedAt === 'string' ? parsed.metaUpdatedAt : null,
      wording: parsed.wording.filter(isRemoteScheme),
    };
  } catch {
    return null;
  }
}

export function writeCache(storage: Pick<Storage, 'setItem'> | undefined, cache: CachedCatalog): void {
  try {
    storage?.setItem(CATALOG_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* full or private: the bundled copy still works */
  }
}

/** What a refresh needs from the backend; a fake stands in for it in tests. */
export type CatalogSource = {
  meta(): Promise<{ updatedAt: string | null } | null>;
  rows(): Promise<RemoteRow[] | null>;
};

export type RefreshResult = { cache: CachedCatalog; state: 'same' | 'updated' | 'unreachable' };

/**
 * One daily check: read the one-row catalog_meta, and fetch the scheme rows
 * only when it moved since the last check. `null` from the source means the
 * call failed (offline, a paused backend, a policy error).
 */
export async function refreshCatalog(
  source: CatalogSource,
  cache: CachedCatalog | null,
  bundled: ReadonlyMap<string, Scheme>,
  bundledVersion: number,
  now: number,
): Promise<RefreshResult> {
  const kept: CachedCatalog = cache ?? { checkedAt: 0, metaUpdatedAt: null, wording: [] };
  const meta = await source.meta().catch(() => null);
  if (!meta) return { cache: kept, state: 'unreachable' };
  if (cache && meta.updatedAt === cache.metaUpdatedAt) {
    return { cache: { ...cache, checkedAt: now }, state: 'same' };
  }
  const rows = await source.rows().catch(() => null);
  if (!rows) return { cache: kept, state: 'unreachable' };
  return {
    cache: { checkedAt: now, metaUpdatedAt: meta.updatedAt, wording: acceptRows(rows, bundled, bundledVersion) },
    state: 'updated',
  };
}
