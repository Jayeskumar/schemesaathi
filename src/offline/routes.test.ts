import { describe, expect, it } from 'vitest';
import { cacheName, cachePlan, cacheVersion, precacheList, referencedAssets, routeRequest, staleCaches } from './routes';

const origin = 'https://main.example.amplifyapp.test';
const files = [
  'index.html',
  'schemes.html',
  'favicon.svg',
  'manifest.webmanifest',
  'sw.js',
  'assets\\index-abc.js',
  'assets/index-abc.css',
  'assets/dist-lazy.js',
  'assets/index-abc.js.map',
  '.vite/manifest.json',
];
const indexHtml = `<script type="module" crossorigin src="/assets/index-abc.js"></script><link rel="stylesheet" href="/assets/index-abc.css">`;

describe('what the service worker keeps', () => {
  it('lists the build as URL paths, without itself, source maps or dotfiles', () => {
    expect(precacheList(files)).toEqual([
      '/assets/dist-lazy.js',
      '/assets/index-abc.css',
      '/assets/index-abc.js',
      '/favicon.svg',
      '/index.html',
      '/manifest.webmanifest',
      '/schemes.html',
    ]);
    expect(() => precacheList(['assets/a.js'])).toThrow(/index\.html/);
  });

  it('downloads at install only what the pages load; the sign-in chunks wait until used', () => {
    const plan = cachePlan(precacheList(files), [indexHtml, '<p>no scripts</p>']);
    expect(plan.lazy).toEqual(['/assets/dist-lazy.js']);
    expect(plan.precache).toContain('/assets/index-abc.js');
    expect(plan.precache).toContain('/schemes.html');
    expect(plan.precache).toContain('/manifest.webmanifest');
    expect(() => cachePlan(['/index.html'], [indexHtml])).toThrow(/not in the build/);
  });

  it('finds the assets a page loads', () => {
    expect(referencedAssets(indexHtml)).toEqual(['/assets/index-abc.css', '/assets/index-abc.js']);
    expect(referencedAssets(`<a href="https://example.org/assets/x.js">`)).toEqual([]);
  });

  it('changes the cache name whenever a file changes, and only clears its own old caches', () => {
    const a = cacheVersion([{ url: '/index.html', hash: '1' }, { url: '/a.js', hash: '2' }]);
    expect(cacheVersion([{ url: '/a.js', hash: '2' }, { url: '/index.html', hash: '1' }])).toBe(a);
    expect(cacheVersion([{ url: '/index.html', hash: '1' }, { url: '/a.js', hash: '3' }])).not.toBe(a);
    const current = cacheName(a);
    expect(staleCaches([current, 'schemesaathi-old', 'someone-else'], current)).toEqual(['schemesaathi-old']);
  });
});

describe('how requests are answered', () => {
  const { precache, lazy } = cachePlan(precacheList(files), [indexHtml]);
  const precached = new Set(precache);
  const lazySet = new Set(lazy);
  const route = (url: string, mode = 'no-cors', method = 'GET') => routeRequest({ url, method, mode }, origin, precached, lazySet);

  it('opens the app from the cache, with any query string or hash', () => {
    expect(route(`${origin}/`, 'navigate')).toEqual({ kind: 'cache', key: '/index.html' });
    expect(route(`${origin}/?amplifygen3_code=abc`, 'navigate')).toEqual({ kind: 'cache', key: '/index.html' });
    expect(route(`${origin}/#s=ss1.abc`, 'navigate')).toEqual({ kind: 'cache', key: '/index.html' });
    expect(route(`${origin}/schemes.html`, 'navigate')).toEqual({ kind: 'cache', key: '/schemes.html' });
    expect(route(`${origin}/schemes`, 'navigate')).toEqual({ kind: 'cache', key: '/schemes.html' });
    expect(route(`${origin}/no-such-page`, 'navigate')).toEqual({ kind: 'page', fallback: '/index.html' });
  });

  it('serves built files from the cache and keeps lazy ones once fetched', () => {
    expect(route(`${origin}/assets/index-abc.js`)).toEqual({ kind: 'cache', key: '/assets/index-abc.js' });
    expect(route(`${origin}/assets/dist-lazy.js`)).toEqual({ kind: 'runtime', key: '/assets/dist-lazy.js' });
  });

  it('never touches the backend, other sites, writes or the worker itself', () => {
    expect(route('https://abc.backend.example/rest/v1/schemes')).toEqual({ kind: 'network' });
    expect(route(`${origin}/assets/index-abc.js`, 'cors', 'POST')).toEqual({ kind: 'network' });
    expect(route(`${origin}/sw.js`)).toEqual({ kind: 'network' });
    expect(route(`${origin}/unknown.png`)).toEqual({ kind: 'network' });
    expect(route('not a url')).toEqual({ kind: 'network' });
  });
});
