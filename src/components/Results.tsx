import { useMemo, useState, type ReactNode } from 'react';
import type { Category, Scheme } from '../data/scheme';
import { pick, type Locale } from '../data/text';
import { buildChecklist } from '../engine/checklist';
import type { Match, MatchReport } from '../engine/match';
import { copy as ui, resultSummary, t } from '../i18n';
import type { SavedProfile } from '../lib/profiles';
import { SchemeCard } from './SchemeCard';
import { track } from '../lib/impact';

type Props = {
  locale: Locale;
  report: MatchReport;
  copy: Map<string, Scheme>;
  banner: string;
  profiles: SavedProfile[];
  notice: string | null;
  onEdit: () => void;
  onAgain: () => void;
  onSave: (label: string) => void;
  onOpen: (profile: SavedProfile) => void;
  onForget: (id: string) => void;
  onShare: () => void;
  /** The optional-account panel, given the profile name typed above it. */
  account?: (label: string) => ReactNode;
};

export function Results({
  locale,
  report,
  copy,
  banner,
  profiles,
  notice,
  onEdit,
  onAgain,
  onSave,
  onOpen,
  onForget,
  onShare,
  account,
}: Props) {
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [label, setLabel] = useState('');
  const matches = useMemo(
    () =>
      report.matches.map((match) => ({
        ...match,
        scheme: copy.get(match.scheme.id) ?? match.scheme,
      })),
    [copy, report.matches],
  );
  const visible = matches.filter((match) => filter === 'all' || match.scheme.category === filter);
  const likely = matches.filter((match) => match.level === 'likely').length;
  const checklist = buildChecklist(matches);
  const categories = [...new Set(matches.map((match) => match.scheme.category))];

  return (
    <div>
      <p className="banner" role="status">
        {banner}
      </p>
      <div className="summary">
        <h2 className="count">{t(locale, ui.resultsTitle)}</h2>
      </div>
      <p aria-live="polite">{resultSummary(locale, likely, matches.length - likely)}</p>
      {report.notes.map((note) => (
        <p key={note.en} className="note" style={{ padding: '0.75rem 0.9rem' }}>
          {pick(locale, note)}
        </p>
      ))}
      <div className="chips no-print" role="group" aria-label={t(locale, ui.filterBy)}>
        <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          {t(locale, ui.filterAll)}
        </button>
        {categories.map((category) => (
          <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>
            {t(locale, ui.categories[category])}
          </button>
        ))}
      </div>
      {visible.length === 0 && <p className="panel">{t(locale, ui.empty)}</p>}
      {visible.map((match: Match) => (
        <SchemeCard key={match.scheme.id} match={match} locale={locale} />
      ))}

      <section className="panel checklist" id="checklist">
        <h2>{t(locale, ui.papers)}</h2>
        <p className="hint">{t(locale, ui.papersHint)}</p>
        <ol>
          {checklist.map((item) => (
            <li key={item.id}>
              <strong>{pick(locale, item.label)}</strong>
              <span className="fine">{item.schemeNames.map((name) => pick(locale, name)).join(' · ')}</span>
            </li>
          ))}
        </ol>
        <div className="row no-print">
          <button className="secondary" type="button" onClick={onShare}>
            {t(locale, ui.share)}
          </button>
          <button className="secondary" type="button" onClick={() => {
              track({ event_type: 'checklist_printed' });
              window.print();
            }}>
            {t(locale, ui.print)}
          </button>
        </div>
        <p className="fine no-print">{t(locale, ui.shareWarning)}</p>
      </section>

      <section className="panel no-print">
        <h2>{t(locale, ui.save)}</h2>
        {notice && <p role="status">{notice}</p>}
        <label className="field">
          {t(locale, ui.profileName)}
          <input value={label} placeholder={t(locale, ui.profilePlaceholder)} onChange={(event) => setLabel(event.target.value)} />
        </label>
        <button className="primary" type="button" style={{ marginTop: '0.7rem' }} onClick={() => onSave(label)}>
          {t(locale, ui.save)}
        </button>
        {profiles.length > 0 && (
          <>
            <h3>{t(locale, ui.savedList)}</h3>
            <ul>
              {profiles.map((profile) => (
                <li key={profile.id}>
                  <button type="button" className="ghost" onClick={() => onOpen(profile)}>
                    {t(locale, ui.open)} {profile.label}
                  </button>
                  <button type="button" className="ghost" onClick={() => onForget(profile.id)}>
                    {t(locale, ui.remove)}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {account?.(label)}
      </section>

      <div className="row no-print" style={{ marginTop: '0.8rem' }}>
        <button className="secondary" type="button" onClick={onEdit}>
          {t(locale, ui.edit)}
        </button>
        <button className="secondary" type="button" onClick={onAgain}>
          {t(locale, ui.again)}
        </button>
      </div>

      <aside className="help">
        <h2>{t(locale, ui.helpTitle)}</h2>
        <p>{t(locale, ui.helpBody)}</p>
      </aside>
    </div>
  );
}
