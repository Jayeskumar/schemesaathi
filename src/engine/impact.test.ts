import { describe, expect, it } from 'vitest';
import { selvi, selviDaughter } from '../data/samples';
import { schemes } from '../data/schemes';
import { districts, OUTSIDE_TAMIL_NADU } from '../data/districts';
import {
  countingAllowed,
  ImpactQueue,
  impactView,
  isValidEvent,
  MAX_BATCH,
  resultsEvents,
  visitKey,
  type SummaryRow,
} from './impact';
import { matchIds, matchSchemes } from './match';
import { encodeShare } from './shareCode';

describe('impact events', () => {
  it('sends one results row with the district, and scheme rows without it', () => {
    const report = matchSchemes(selvi);
    const events = resultsEvents(report, selvi.districtId);
    expect(events[0]).toEqual({ event_type: 'results_shown', district_id: selvi.districtId });
    const schemeRows = events.slice(1);
    expect(schemeRows.map((event) => event.scheme_key)).toEqual(matchIds(report, 'likely'));
    for (const event of schemeRows) {
      expect(event.event_type).toBe('scheme_shown');
      expect(event).not.toHaveProperty('district_id');
    }
  });

  it('never carries an answer: only the event, a scheme id and a district id', () => {
    const allowed = new Set(['event_type', 'scheme_key', 'district_id']);
    for (const event of resultsEvents(matchSchemes(selviDaughter), selviDaughter.districtId)) {
      for (const key of Object.keys(event)) expect(allowed.has(key)).toBe(true);
    }
  });

  it('builds rows the table accepts for every scheme and district id in the app', () => {
    for (const scheme of schemes) expect(isValidEvent({ event_type: 'official_opened', scheme_key: scheme.id }), scheme.id).toBe(true);
    for (const id of [...districts.map((district) => district.id), OUTSIDE_TAMIL_NADU]) {
      expect(isValidEvent({ event_type: 'results_shown', district_id: id }), id).toBe(true);
    }
    expect(isValidEvent({ event_type: 'scheme_shown' })).toBe(false);
    expect(isValidEvent({ event_type: 'results_shown', scheme_key: 'cmchis' })).toBe(false);
    expect(isValidEvent({ event_type: 'results_shown', district_id: 'Chennai!' })).toBe(false);
    expect(resultsEvents(matchSchemes(selvi), '')[0]).toEqual({ event_type: 'results_shown' });
  });
});

describe('counting consent', () => {
  it('is off when the person turned it off or the browser asks not to track', () => {
    expect(countingAllowed({ optedOut: false })).toBe(true);
    expect(countingAllowed({ optedOut: true })).toBe(false);
    expect(countingAllowed({ optedOut: false, globalPrivacyControl: true })).toBe(false);
    expect(countingAllowed({ optedOut: false, doNotTrack: '1' })).toBe(false);
    expect(countingAllowed({ optedOut: false, doNotTrack: '0', globalPrivacyControl: false })).toBe(true);
  });
});

describe('the send queue', () => {
  it('counts the same thing once per family, and a changed answer as a new result', () => {
    const queue = new ImpactQueue();
    const key = visitKey(encodeShare(selvi));
    expect(visitKey(encodeShare(selvi))).toBe(key);
    expect(visitKey(encodeShare(selviDaughter))).not.toBe(key);
    expect(queue.add({ event_type: 'results_shown' }, key)).toBe(1);
    expect(queue.add({ event_type: 'results_shown' }, key)).toBe(0);
    expect(queue.add({ event_type: 'official_opened', scheme_key: 'cmchis' }, key)).toBe(1);
    expect(queue.add({ event_type: 'official_opened', scheme_key: 'cmchis' }, key)).toBe(0);
    expect(queue.add({ event_type: 'results_shown' }, 'other-family')).toBe(1);
    expect(queue.add({ event_type: 'scheme_shown' }, key)).toBe(0);
    expect(queue.size).toBe(3);
  });

  it('sends at most one batch of 50 at a time', () => {
    const queue = new ImpactQueue();
    for (let i = 0; i < MAX_BATCH + 7; i += 1) queue.add({ event_type: 'results_shown' }, `family-${i}`);
    expect(queue.drain()).toHaveLength(MAX_BATCH);
    expect(queue.drain()).toHaveLength(7);
    expect(queue.drain()).toHaveLength(0);
  });
});

describe('the public summary', () => {
  const row = (partial: Partial<SummaryRow>): SummaryRow => ({
    breakdown: 'total',
    event_type: 'results_shown',
    district_id: null,
    scheme_key: null,
    events: 0,
    first_day: '2027-01-02',
    last_day: '2027-01-09',
    ...partial,
  });

  it('orders totals as the page lists them and breakdowns by count', () => {
    const view = impactView([
      row({ event_type: 'official_opened', events: '12', first_day: '2027-01-03' }),
      row({ events: 40, first_day: '2027-01-02', last_day: '2027-01-08' }),
      row({ breakdown: 'district', district_id: 'madurai', events: 6 }),
      row({ breakdown: 'district', district_id: 'chennai', events: 9 }),
      row({ breakdown: 'scheme', event_type: 'official_opened', scheme_key: 'cmchis', events: 7 }),
      row({ breakdown: 'scheme', event_type: 'scheme_shown', scheme_key: 'widow-pension', events: 5 }),
    ]);
    expect(view.totals).toEqual([
      { eventType: 'results_shown', events: 40 },
      { eventType: 'official_opened', events: 12 },
    ]);
    expect(view.districts.map((district) => district.districtId)).toEqual(['chennai', 'madurai']);
    expect(view.schemesOpened).toEqual([{ schemeKey: 'cmchis', events: 7 }]);
    expect(view.schemesShown).toEqual([{ schemeKey: 'widow-pension', events: 5 }]);
    expect(view.firstDay).toBe('2027-01-02');
    expect(view.lastDay).toBe('2027-01-09');
  });

  it('says there is nothing yet rather than showing zeros', () => {
    const view = impactView([]);
    expect(view.totals).toEqual([]);
    expect(view.firstDay).toBeNull();
    expect(impactView([row({ event_type: 'household_income' as never, events: 3 })]).totals).toEqual([]);
  });
});
