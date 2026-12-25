/**
 * The service worker: the whole app, the scheme list page and every asset are
 * cached at install, so a family can open it again with no signal. The
 * backend (another origin) is never cached. A new version installs in the
 * background and takes over once every tab of the old one is closed, so an
 * open page never loses a lazily loaded file mid-use.
 *
 * Built by scripts/build-sw.mjs, which fills in the precache list.
 */
import { cacheName, routeRequest, SHELL, staleCaches } from './routes';

declare const __PRECACHE__: string[];
declare const __LAZY__: string[];
declare const __CACHE_VERSION__: string;

type ExtendableEvent = Event & { waitUntil(promise: Promise<unknown>): void };
type FetchEvent = ExtendableEvent & {
  request: Request;
  respondWith(response: Promise<Response>): void;
};
type Worker = {
  location: Location;
  clients: { claim(): Promise<void> };
  addEventListener(type: 'install' | 'activate', listener: (event: ExtendableEvent) => void): void;
  addEventListener(type: 'fetch', listener: (event: FetchEvent) => void): void;
};

const worker = self as unknown as Worker;
const PRECACHE = __PRECACHE__;
const CACHE = cacheName(__CACHE_VERSION__);
const precached = new Set(PRECACHE);
const lazy = new Set(__LAZY__);

worker.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' })))),
  );
});

worker.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(staleCaches(names, CACHE).map((name) => caches.delete(name))))
      .then(() => worker.clients.claim()),
  );
});

async function fromCache(key: string, request: Request): Promise<Response> {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(key);
  return hit ?? fetch(request);
}

async function runtime(key: string, request: Request): Promise<Response> {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(key);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(key, response.clone());
  return response;
}

async function page(request: Request, fallback: string): Promise<Response> {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(CACHE);
    return (await cache.match(fallback)) ?? (await cache.match(SHELL)) ?? Response.error();
  }
}

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  const route = routeRequest({ url: request.url, method: request.method, mode: request.mode }, worker.location.origin, precached, lazy);
  if (route.kind === 'cache') event.respondWith(fromCache(route.key, request));
  else if (route.kind === 'runtime') event.respondWith(runtime(route.key, request));
  else if (route.kind === 'page') event.respondWith(page(request, route.fallback));
});
