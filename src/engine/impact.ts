import type { MatchReport } from './match';

/**
 * The impact counter, without personal data.
 *
 * A count is a screen or a click, never a person: no account id, no device
 * id, no answers, no time of day (the backend stamps only the IST date). The
 * one place a district appears is the "results shown" row; scheme rows carry
 * no district. The public summary hides any district or scheme with fewer
 * than 5 counts (migrations/20261225100400_create_impact_events.sql).
 */

export const IMPACT_EVENT_TYPES = [
  'results_shown',
  'scheme_shown',
  'official_opened',
  'checklist_printed',
  'result_shared',
  'profile_saved',
] as const;

export type ImpactEventType = (typeof IMPACT_EVENT_TYPES)[number];

export type ImpactEvent = {
  event_type: ImpactEventType;
  scheme_key?: string;
  district_id?: string;
};

/** The most rows one visit sends in one request. */
export const MAX_BATCH = 50;

const KEY_PATTERN = /^[a-z0-9][a-z0-9-]{1,59}$/;
const DISTRICT_PATTERN = /^[a-z0-9][a-z0-9-]{1,39}$/;
const NEEDS_SCHEME: ReadonlySet<ImpactEventType> = new Set(['scheme_shown', 'official_opened']);

/** The same rules the table's check constraints apply, so a bad row never costs a request. */
export function isValidEvent(event: ImpactEvent): boolean {
  if (!IMPACT_EVENT_TYPES.includes(event.event_type)) return false;
  if (NEEDS_SCHEME.has(event.event_type) !== (event.scheme_key !== undefined)) return false;
  if (event.scheme_key !== undefined && !KEY_PATTERN.test(event.scheme_key)) return false;
  if (event.district_id !== undefined && !DISTRICT_PATTERN.test(event.district_id)) return false;
  return true;
}

/** What one results screen adds: one "results shown" with the district, one row per likely scheme without it. */
export function resultsEvents(report: MatchReport, districtId: string | null): ImpactEvent[] {
  const events: ImpactEvent[] = [
    districtId ? { event_type: 'results_shown', district_id: districtId } : { event_type: 'results_shown' },
  ];
  for (const match of report.matches) {
    if (match.level === 'likely') events.push({ event_type: 'scheme_shown', scheme_key: match.scheme.id });
  }
  return events.filter(isValidEvent);
}

export type PrivacySignals = {
  optedOut: boolean;
  globalPrivacyControl?: boolean;
  doNotTrack?: string | null;
};

/** Counting is on unless the person turned it off or the browser asks sites not to track. */
export function countingAllowed(signals: PrivacySignals): boolean {
  if (signals.optedOut) return false;
  if (signals.globalPrivacyControl === true) return false;
  if (signals.doNotTrack === '1' || signals.doNotTrack === 'yes') return false;
  return true;
}

/**
 * A short, one-way key for "the same family's results", kept in memory only,
 * so changing an answer counts as a new result but re-rendering does not.
 */
export function visitKey(shareCode: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < shareCode.length; index += 1) {
    hash ^= shareCode.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** Events waiting for the next send, each counted once per visit key. */
export class ImpactQueue {
  private readonly seen = new Set<string>();
  private pending: ImpactEvent[] = [];

  add(events: ImpactEvent | ImpactEvent[], key: string): number {
    let added = 0;
    for (const event of Array.isArray(events) ? events : [events]) {
      if (!isValidEvent(event)) continue;
      const id = `${key}|${event.event_type}|${event.scheme_key ?? ''}`;
      if (this.seen.has(id)) continue;
      this.seen.add(id);
      this.pending.push(event);
      added += 1;
    }
    return added;
  }

  get size(): number {
    return this.pending.length;
  }

  /** Take up to MAX_BATCH events; anything beyond that waits for the next send. */
  drain(): ImpactEvent[] {
    const batch = this.pending.slice(0, MAX_BATCH);
    this.pending = this.pending.slice(MAX_BATCH);
    return batch;
  }

  clear(): void {
    this.pending = [];
  }
}

export type SummaryRow = {
  breakdown: 'total' | 'district' | 'scheme';
  event_type: ImpactEventType;
  district_id: string | null;
  scheme_key: string | null;
  events: number | string;
  first_day: string;
  last_day: string;
};

export type ImpactView = {
  totals: { eventType: ImpactEventType; events: number }[];
  districts: { districtId: string; events: number }[];
  schemesOpened: { schemeKey: string; events: number }[];
  schemesShown: { schemeKey: string; events: number }[];
  firstDay: string | null;
  lastDay: string | null;
};

/** The public summary as the page shows it. Postgres bigint may arrive as a string. */
export function impactView(rows: SummaryRow[]): ImpactView {
  const count = (value: number | string) => {
    const parsed = typeof value === 'number' ? value : Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };
  const byDesc = <T extends { events: number }>(list: T[]) => list.sort((a, b) => b.events - a.events);
  const totals = new Map<ImpactEventType, number>();
  const districts: ImpactView['districts'] = [];
  const schemesOpened: ImpactView['schemesOpened'] = [];
  const schemesShown: ImpactView['schemesShown'] = [];
  let firstDay: string | null = null;
  let lastDay: string | null = null;

  for (const row of rows) {
    if (!IMPACT_EVENT_TYPES.includes(row.event_type)) continue;
    const events = count(row.events);
    if (row.breakdown === 'total') {
      totals.set(row.event_type, events);
      if (!firstDay || row.first_day < firstDay) firstDay = row.first_day;
      if (!lastDay || row.last_day > lastDay) lastDay = row.last_day;
    } else if (row.breakdown === 'district' && row.event_type === 'results_shown' && row.district_id) {
      districts.push({ districtId: row.district_id, events });
    } else if (row.breakdown === 'scheme' && row.scheme_key) {
      if (row.event_type === 'official_opened') schemesOpened.push({ schemeKey: row.scheme_key, events });
      if (row.event_type === 'scheme_shown') schemesShown.push({ schemeKey: row.scheme_key, events });
    }
  }

  return {
    totals: IMPACT_EVENT_TYPES.filter((type) => totals.has(type)).map((eventType) => ({ eventType, events: totals.get(eventType)! })),
    districts: byDesc(districts),
    schemesOpened: byDesc(schemesOpened),
    schemesShown: byDesc(schemesShown),
    firstDay,
    lastDay,
  };
}
