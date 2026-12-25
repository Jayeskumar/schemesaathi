import { useEffect, useState } from 'react';
import { districtById, OUTSIDE_TAMIL_NADU } from '../data/districts';
import { schemes } from '../data/schemes';
import { pick, type Locale } from '../data/text';
import type { ImpactView } from '../engine/impact';
import { copy as ui, countedBetween, t } from '../i18n';
import { backendConfigured } from '../lib/backend';
import { browserSaysDoNotTrack, countingOn, loadImpact, setCounting } from '../lib/impact';

const schemeNames = new Map(schemes.map((scheme) => [scheme.id, scheme.name]));

function districtName(locale: Locale, id: string): string {
  if (id === OUTSIDE_TAMIL_NADU) return locale === 'ta' ? 'தமிழ்நாட்டுக்கு வெளியே' : 'Outside Tamil Nadu';
  const district = districtById(id);
  return district ? pick(locale, district.name) : id;
}

function schemeName(locale: Locale, key: string): string {
  const name = schemeNames.get(key);
  return name ? pick(locale, name) : key;
}

function formatCount(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale === 'ta' ? 'ta-IN' : 'en-IN').format(value);
}

function Breakdown({ title, rows, locale }: { title: string; rows: { label: string; events: number }[]; locale: Locale }) {
  if (rows.length === 0) return null;
  return (
    <section className="panel">
      <h3>{title}</h3>
      <table className="counts">
        <tbody>
          {rows.slice(0, 15).map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{formatCount(locale, row.events)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function CountingChoice({ locale }: { locale: Locale }) {
  const [on, setOn] = useState(countingOn);
  if (!backendConfigured) return null;
  if (browserSaysDoNotTrack()) return <p className="fine">{t(locale, ui.countingBrowser)}</p>;
  return (
    <label className="tick">
      <input
        type="checkbox"
        checked={on}
        onChange={(event) => {
          setCounting(event.target.checked);
          setOn(countingOn());
        }}
      />
      <span>
        {t(locale, ui.counting)}
        <span className="hint block">{t(locale, ui.countingHint)}</span>
      </span>
    </label>
  );
}

type State = { kind: 'off' } | { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; view: ImpactView };

export function Impact({ locale }: { locale: Locale }) {
  const [state, setState] = useState<State>(backendConfigured ? { kind: 'loading' } : { kind: 'off' });

  useEffect(() => {
    if (!backendConfigured) return;
    let live = true;
    void loadImpact().then((result) => {
      if (live) setState(result.ok ? { kind: 'ready', view: result.value } : { kind: 'error' });
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <section aria-labelledby="impact-title">
      <h2 id="impact-title">{t(locale, ui.impactTitle)}</h2>
      <p className="lede">{t(locale, ui.impactIntro)}</p>
      <p className="note">{t(locale, ui.impactCaveat)}</p>
      {state.kind === 'off' && <p className="panel">{t(locale, ui.impactOff)}</p>}
      {state.kind === 'loading' && <p role="status">{t(locale, ui.impactLoading)}</p>}
      {state.kind === 'error' && (
        <p className="panel" role="status">
          {t(locale, ui.impactError)}
        </p>
      )}
      {state.kind === 'ready' && state.view.totals.length === 0 && <p className="panel">{t(locale, ui.impactNone)}</p>}
      {state.kind === 'ready' && state.view.totals.length > 0 && (
        <>
          {state.view.firstDay && state.view.lastDay && (
            <p className="fine">{countedBetween(locale, state.view.firstDay, state.view.lastDay)}</p>
          )}
          <dl className="totals">
            {state.view.totals.map((total) => (
              <div key={total.eventType}>
                <dt>{t(locale, ui.impactEvents[total.eventType])}</dt>
                <dd>{formatCount(locale, total.events)}</dd>
              </div>
            ))}
          </dl>
          <Breakdown
            locale={locale}
            title={t(locale, ui.impactDistricts)}
            rows={state.view.districts.map((row) => ({ label: districtName(locale, row.districtId), events: row.events }))}
          />
          <Breakdown
            locale={locale}
            title={t(locale, ui.impactOpened)}
            rows={state.view.schemesOpened.map((row) => ({ label: schemeName(locale, row.schemeKey), events: row.events }))}
          />
          <Breakdown
            locale={locale}
            title={t(locale, ui.impactShown)}
            rows={state.view.schemesShown.map((row) => ({ label: schemeName(locale, row.schemeKey), events: row.events }))}
          />
          <p className="fine">{t(locale, ui.impactSmall)}</p>
        </>
      )}
      <CountingChoice locale={locale} />
    </section>
  );
}
