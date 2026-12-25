// Last build step: write dist/sw.js. Pages, public files and the assets the
// pages load are precached; the on-demand sign-in chunks are cached on first
// use (src/offline/routes.ts). Runs after `vite build` and the pre-render step,
// so their files are included. Uses Vite's build API: no extra dependency.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { cacheName, cachePlan, cacheVersion, precacheList } from '../src/offline/routes.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) throw new Error('Run `vite build` first: dist/index.html is missing.');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [relative(dist, path)];
  });
}

const urls = precacheList(walk(dist));
const pages = urls.filter((url) => url.endsWith('.html')).map((url) => readFileSync(join(dist, url.slice(1)), 'utf8'));
const { precache, lazy } = cachePlan(urls, pages);
// Every file counts towards the version, lazy ones too, so a new build always replaces the cache.
const entries = urls.map((url) => ({
  url,
  hash: createHash('sha256').update(readFileSync(join(dist, url.slice(1)))).digest('hex'),
}));
const version = cacheVersion(entries);

await build({
  configFile: false,
  logLevel: 'warn',
  publicDir: false,
  define: {
    __PRECACHE__: JSON.stringify(precache),
    __LAZY__: JSON.stringify(lazy),
    __CACHE_VERSION__: JSON.stringify(version),
  },
  build: {
    outDir: dist,
    emptyOutDir: false,
    copyPublicDir: false,
    minify: true,
    sourcemap: false,
    lib: { entry: join(root, 'src/offline/sw.ts'), formats: ['es'], fileName: () => 'sw.js' },
  },
});

const size = (list) => (list.reduce((sum, url) => sum + statSync(join(dist, url.slice(1))).size, 0) / 1024).toFixed(1);
console.log(
  `sw.js: ${precache.length} files precached (${size(precache)} kB before compression), ` +
    `${lazy.length} cached on first use (${size(lazy)} kB), cache ${cacheName(version)}`,
);
