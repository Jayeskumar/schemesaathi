import { countingAllowed, ImpactQueue, impactView, type ImpactEvent, type ImpactView, type SummaryRow } from '../engine/impact';
import type { Outcome } from './account';
import { backend, backendConfigured } from './backend';

/**
 * Sends the impact counts. Events wait in memory (never on disk) and go in
 * one request a few seconds after the results screen, or when the page is
 * hidden. A failed send is dropped, not retried: the counts are a floor,
 * and a paused Basic-plan backend is not woken again and again.
 */

const OPT_OUT_KEY = 'schemesaathi.count';
const SEND_AFTER_MS = 8000;

const queue = new ImpactQueue();
let timer: ReturnType<typeof setTimeout> | undefined;
let installed = false;
/** The family whose results are on screen; null for the built-in samples, which are never counted. */
let currentVisit: string | null = null;

function optedOut(): boolean {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === 'off';
  } catch {
    return false;
  }
}

export function browserSaysDoNotTrack(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return !countingAllowed({ optedOut: false, globalPrivacyControl: nav.globalPrivacyControl, doNotTrack: nav.doNotTrack });
}

/** Whether this phone adds to the counts. */
export function countingOn(): boolean {
  if (!backendConfigured) return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return countingAllowed({ optedOut: optedOut(), globalPrivacyControl: nav.globalPrivacyControl, doNotTrack: nav.doNotTrack });
}

export function setCounting(on: boolean): void {
  try {
    if (on) localStorage.removeItem(OPT_OUT_KEY);
    else localStorage.setItem(OPT_OUT_KEY, 'off');
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  if (!on) queue.clear();
}

export async function flushImpact(): Promise<void> {
  if (timer) clearTimeout(timer);
  timer = undefined;
  if (!countingOn()) {
    queue.clear();
    return;
  }
  const batch = queue.drain();
  const pending = backend();
  if (batch.length === 0 || !pending) return;
  try {
    // Insert only: the table grants no SELECT, so nothing is read back.
    await (await pending).from('impact_events').insert(batch);
  } catch {
    /* dropped on purpose */
  }
}

function install(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flushImpact();
  });
  window.addEventListener('pagehide', () => void flushImpact());
}

/** Start counting for the results now on screen (a visit key), or stop with null. */
export function beginVisit(key: string | null): void {
  currentVisit = key;
}

/** Count something for the results on screen; the same thing twice for one family counts once. */
export function track(events: ImpactEvent | ImpactEvent[]): void {
  if (!currentVisit || !countingOn()) return;
  if (queue.add(events, currentVisit) === 0) return;
  install();
  if (!timer) timer = setTimeout(() => void flushImpact(), SEND_AFTER_MS);
}

/** The public summary. Called only when someone opens the counts page. */
export async function loadImpact(): Promise<Outcome<ImpactView>> {
  const pending = backend();
  if (!pending) return { ok: false, problem: 'network' };
  try {
    const { data, error } = await (await pending).rpc('impact_summary');
    if (error) return { ok: false, problem: 'network' };
    return { ok: true, value: impactView((data ?? []) as SummaryRow[]) };
  } catch {
    return { ok: false, problem: 'network' };
  }
}
