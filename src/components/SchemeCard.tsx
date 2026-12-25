import { useState } from 'react';
import type { Scheme } from '../data/scheme';
import { pick, type Locale } from '../data/text';
import type { Match } from '../engine/match';
import { copy as ui, t } from '../i18n';
import { explainForScreen } from '../lib/simpleExplain';
import { hasTamilVoice, speak, stopSpeaking } from '../lib/speech';
import { track } from '../lib/impact';

export function SchemeCard({ match, locale }: { match: Match; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const scheme: Scheme = match.scheme;
  const explained = explainForScreen(scheme, locale);

  function read() {
    const result = speak(`${pick(locale, scheme.name)}. ${pick(locale, scheme.headline)}. ${explained.text}`, locale);
    if (result === 'missing-tamil') setVoiceNote(t(locale, ui.noTamilVoice));
    else if (result === 'unsupported') setVoiceNote(t(locale, ui.noVoice));
    else setVoiceNote(null);
    if (locale === 'ta' && result === 'spoken' && !hasTamilVoice()) setVoiceNote(t(locale, ui.noTamilVoice));
  }

  return (
    <article className={`card ${match.level}`} id={`scheme-${scheme.id}`}>
      <div className="badges">
        <span className={`badge ${match.level}`}>{t(locale, match.level === 'likely' ? ui.likely : ui.possible)}</span>
        <span className="badge">{t(locale, ui.kinds[scheme.benefitKind])}</span>
        <span className="badge">{t(locale, ui.governments[scheme.government])}</span>
        <span className="badge">{t(locale, ui.categories[scheme.category])}</span>
        {scheme.certainty === 'partial' && <span className="badge warn">{t(locale, ui.confirmFigure)}</span>}
      </div>
      <h3>{pick(locale, scheme.name)}</h3>
      <p className="headline">{pick(locale, scheme.headline)}</p>
      <p>{pick(locale, scheme.summary)}</p>
      <h4>{t(locale, ui.why)}</h4>
      <ul>
        {match.reasons.map((reason) => (
          <li key={reason.en}>{pick(locale, reason)}</li>
        ))}
      </ul>
      <h4>{t(locale, ui.benefits)}</h4>
      <ul>
        {scheme.benefits.map((benefit) => (
          <li key={benefit.en}>{pick(locale, benefit)}</li>
        ))}
      </ul>
      <h4>{t(locale, ui.cardPapers)}</h4>
      <ul>
        {scheme.documents.map((document) => (
          <li key={document.id}>{pick(locale, document.label)}</li>
        ))}
      </ul>
      {match.caveats.map((caveat) => (
        <p key={caveat.en} className="fine">
          {pick(locale, caveat)}
        </p>
      ))}
      {scheme.caution && <p className="fine">{pick(locale, scheme.caution)}</p>}
      {scheme.uncertainty && (
        <p className="fine">
          <strong>{t(locale, ui.confirmFigure)}. </strong>
          {pick(locale, scheme.uncertainty)}
        </p>
      )}
      {open && (
        <div className="plain">
          <p>{explained.text}</p>
          <p className="fine">{t(locale, ui.aiOff)}</p>
        </div>
      )}
      <p>
        <strong>{t(locale, ui.where)}. </strong>
        {pick(locale, scheme.whereToGo)}
      </p>
      {voiceNote && <p className="fine">{voiceNote}</p>}
      <div className="actions">
        <a
          className="primary-link"
          href={scheme.applyUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => track({ event_type: 'official_opened', scheme_key: scheme.id })}
        >
          {t(locale, ui.official)}
          <span className="sr-only"> ({t(locale, ui.newTab)})</span>
        </a>
        <a href={scheme.sourceUrl} target="_blank" rel="noreferrer">
          {pick(locale, scheme.sourceLabel)}
          <span className="sr-only"> ({t(locale, ui.newTab)})</span>
        </a>
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          {t(locale, open ? ui.hideSimpler : ui.simpler)}
        </button>
        <button type="button" onClick={read}>
          {t(locale, ui.read)}
        </button>
        <button type="button" onClick={stopSpeaking}>
          {t(locale, ui.stopRead)}
        </button>
      </div>
    </article>
  );
}
