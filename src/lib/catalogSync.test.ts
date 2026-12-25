import { describe, expect, it } from 'vitest';
import { CATALOG_VERSION, type Scheme } from '../data/scheme';
import { schemes } from '../data/schemes';
import {
  acceptRows,
  applyWording,
  CATALOG_CACHE_KEY,
  CHECK_EVERY_MS,
  isDue,
  isRemoteScheme,
  isTrustedLink,
  mergeWording,
  readCache,
  refreshCatalog,
  writeCache,
  type CatalogSource,
  type RemoteRow,
} from './catalogSync';

const bundled = new Map(schemes.map((scheme) => [scheme.id, scheme]));
const first = schemes[0]!;
const row = (payload: unknown, key = first.id, version = CATALOG_VERSION): RemoteRow => ({
  scheme_key: key,
  catalog_version: version,
  payload,
});

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    map,
  };
}

describe('remote catalog checks', () => {
  it('accepts every bundled scheme as it would be published', () => {
    for (const scheme of schemes) expect(isRemoteScheme(JSON.parse(JSON.stringify(scheme))), scheme.id).toBe(true);
  });

  it('refuses payloads with missing Tamil, empty text or no benefits', () => {
    expect(isRemoteScheme({ ...first, name: { en: first.name.en } })).toBe(false);
    expect(isRemoteScheme({ ...first, headline: { en: ' ', ta: first.headline.ta } })).toBe(false);
    expect(isRemoteScheme({ ...first, benefits: [] })).toBe(false);
    expect(isRemoteScheme({ ...first, certainty: 'certain' })).toBe(false);
    expect(isRemoteScheme({ ...first, certainty: 'partial', uncertainty: undefined })).toBe(false);
    expect(isRemoteScheme(null)).toBe(false);
    expect(isRemoteScheme('scheme')).toBe(false);
  });

  it('skips unknown schemes, older catalog versions and mismatched ids', () => {
    const good = row(first);
    expect(acceptRows([good], bundled, CATALOG_VERSION)).toHaveLength(1);
    expect(acceptRows([row(first, 'not-in-the-app')], bundled, CATALOG_VERSION)).toHaveLength(0);
    expect(acceptRows([row(first, first.id, CATALOG_VERSION - 1)], bundled, CATALOG_VERSION)).toHaveLength(0);
    expect(acceptRows([row(schemes[1], first.id)], bundled, CATALOG_VERSION)).toHaveLength(0);
  });
});

describe('merging remote wording', () => {
  it('takes new text but keeps the rules, category, government and papers from the app', () => {
    const remote: Scheme = {
      ...first,
      headline: { en: 'New headline', ta: 'புதிய தலைப்பு' },
      category: first.category === 'health' ? 'pension' : 'health',
      government: first.government === 'central' ? 'tamil-nadu' : 'central',
      documents: [],
    };
    const merged = mergeWording(first, remote);
    expect(merged.headline.en).toBe('New headline');
    expect(merged.category).toBe(first.category);
    expect(merged.government).toBe(first.government);
    expect(merged.documents).toEqual(first.documents);
    expect(merged.reviewedOn).toBe(first.reviewedOn);
  });

  it('uses a changed link only on the same host or a government host', () => {
    expect(isTrustedLink('https://www.tn.gov.in/scheme', 'https://example.org/')).toBe(true);
    expect(isTrustedLink('https://pmkisan.nic.in/', 'https://example.org/')).toBe(true);
    expect(isTrustedLink('https://example.org/new', 'https://example.org/old')).toBe(true);
    expect(isTrustedLink('https://tn.gov.in.evil.example/', 'https://example.org/')).toBe(false);
    expect(isTrustedLink('https://evilgov.in/', 'https://example.org/')).toBe(false);
    expect(isTrustedLink('http://www.tn.gov.in/', 'https://example.org/')).toBe(false);
    expect(isTrustedLink('https://user@www.tn.gov.in/', 'https://example.org/')).toBe(false);
    expect(isTrustedLink('javascript:alert(1)', 'https://example.org/')).toBe(false);

    const lookalike = mergeWording(first, { ...first, applyUrl: 'https://apply-now.example/', sourceUrl: 'https://www.tn.gov.in/' });
    expect(lookalike.applyUrl).toBe(first.applyUrl);
    expect(lookalike.sourceUrl).toBe('https://www.tn.gov.in/');
  });

  it('counts only schemes whose wording actually changed', () => {
    const same = applyWording(bundled, [first]);
    expect(same.changed).toBe(0);
    expect(same.copy.size).toBe(schemes.length);
    const changed = applyWording(bundled, [{ ...first, summary: { en: 'Shorter.', ta: 'சுருக்கம்.' } }]);
    expect(changed.changed).toBe(1);
    expect(changed.copy.get(first.id)?.summary.en).toBe('Shorter.');
    expect(bundled.get(first.id)?.summary.en).not.toBe('Shorter.');
  });
});

describe('the daily check', () => {
  const now = Date.UTC(2027, 0, 5, 6);

  it('is due once a day, and when the clock went backwards', () => {
    expect(isDue(null, now)).toBe(true);
    expect(isDue({ checkedAt: now - CHECK_EVERY_MS + 1000, metaUpdatedAt: null, wording: [] }, now)).toBe(false);
    expect(isDue({ checkedAt: now - CHECK_EVERY_MS, metaUpdatedAt: null, wording: [] }, now)).toBe(true);
    expect(isDue({ checkedAt: now + 60_000, metaUpdatedAt: null, wording: [] }, now)).toBe(true);
  });

  it('reads the one-row meta first and fetches rows only when it moved', async () => {
    let rowCalls = 0;
    const source = (updatedAt: string | null): CatalogSource => ({
      meta: async () => ({ updatedAt }),
      rows: async () => {
        rowCalls += 1;
        return [row({ ...first, summary: { en: 'Changed.', ta: 'மாற்றம்.' } })];
      },
    });
    const firstRun = await refreshCatalog(source('2027-01-01T00:00:00Z'), null, bundled, CATALOG_VERSION, now);
    expect(firstRun.state).toBe('updated');
    expect(firstRun.cache.wording).toHaveLength(1);
    expect(rowCalls).toBe(1);

    const again = await refreshCatalog(source('2027-01-01T00:00:00Z'), firstRun.cache, bundled, CATALOG_VERSION, now + CHECK_EVERY_MS);
    expect(again.state).toBe('same');
    expect(again.cache.wording).toHaveLength(1);
    expect(again.cache.checkedAt).toBe(now + CHECK_EVERY_MS);
    expect(rowCalls).toBe(1);
  });

  it('keeps the last good copy when the backend cannot be reached', async () => {
    const kept = { checkedAt: now - CHECK_EVERY_MS * 3, metaUpdatedAt: 'x', wording: [first] };
    const offline: CatalogSource = { meta: async () => null, rows: async () => null };
    const failing: CatalogSource = {
      meta: () => Promise.reject(new Error('paused')),
      rows: () => Promise.reject(new Error('paused')),
    };
    const rowsFail: CatalogSource = { meta: async () => ({ updatedAt: 'y' }), rows: async () => null };
    for (const source of [offline, failing, rowsFail]) {
      const result = await refreshCatalog(source, kept, bundled, CATALOG_VERSION, now);
      expect(result.state).toBe('unreachable');
      expect(result.cache).toEqual(kept);
    }
  });

  it('stores the cache on the phone and drops anything that no longer checks out', () => {
    const storage = memoryStorage();
    writeCache(storage, { checkedAt: now, metaUpdatedAt: 'm', wording: [first] });
    expect(readCache(storage)?.wording).toHaveLength(1);
    storage.map.set(CATALOG_CACHE_KEY, JSON.stringify({ checkedAt: now, wording: [first, { id: 'junk' }] }));
    expect(readCache(storage)?.wording).toHaveLength(1);
    storage.map.set(CATALOG_CACHE_KEY, '{not json');
    expect(readCache(storage)).toBeNull();
    expect(readCache(undefined)).toBeNull();
    const full = { setItem: () => { throw new Error('QuotaExceededError'); } };
    expect(() => writeCache(full, { checkedAt: now, metaUpdatedAt: null, wording: [] })).not.toThrow();
  });
});
