import { useEffect, useMemo, useRef, useState } from 'react';
import { schemes } from './data/schemes';
import { CATALOG_VERSION, type Scheme } from './data/scheme';
import { selvi, selviDaughter, selviDaughterInCollege } from './data/samples';
import type { Locale } from './data/text';
import { draftFromAnswers, emptyDraft, problemsForStep, toAnswers, type Draft, type FieldError } from './engine/draft';
import { matchSchemes } from './engine/match';
import { encodeShare } from './engine/shareCode';
import { resultsEvents, visitKey } from './engine/impact';
import { draftNeedingAnswers } from './engine/privacy';
import type { Answers } from './engine/types';
import { copy as ui, t } from './i18n';
import type { CloudProfile } from './lib/account';
import { catalogSource } from './lib/catalogRemote';
import { applyWording, isDue, readCache, refreshCatalog, writeCache } from './lib/catalogSync';
import { beginVisit, track } from './lib/impact';
import { Impact } from './components/Impact';
import { addressWithoutAnswers, answersFromHash, readCurrent, rememberCurrent, wipePhone } from './lib/onPhone';
import { forgetProfile, loadProfiles, rememberProfile, type SavedProfile } from './lib/profiles';
import { Account, useAccount } from './components/Account';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Questions } from './components/Questions';
import { Results } from './components/Results';

const bundled = new Map(schemes.map((scheme) => [scheme.id, scheme]));

function safeStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** The bundled catalog with any wording kept from an earlier check. No network. */
function startingCopy() {
  const cache = readCache(safeStorage());
  return cache ? applyWording(bundled, cache.wording) : { copy: new Map(bundled), changed: 0 };
}

type CatalogState = 'local' | 'updated' | 'unreachable';

/** The demo households are never counted, so a judge or a trainer clicking them adds nothing. */
const SAMPLE_CODES = new Set([selvi, selviDaughter, selviDaughterInCollege].map((sample) => encodeShare(sample)));

function readStoredLocale(): Locale {
  try {
    return localStorage.getItem('schemesaathi.locale') === 'en' ? 'en' : 'ta';
  } catch {
    return 'ta';
  }
}

function WipePhone({ locale, onWipe }: { locale: Locale; onWipe: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!confirming) {
    return (
      <p className="no-print">
        <button className="ghost" type="button" onClick={() => setConfirming(true)}>
          {t(locale, ui.wipe)}
        </button>
      </p>
    );
  }
  return (
    <div className="panel stack no-print" role="group" aria-labelledby="wipe-title">
      <h2 id="wipe-title">{t(locale, ui.wipe)}</h2>
      <p>{t(locale, ui.wipeBody)}</p>
      <button
        className="danger"
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          void onWipe().then(() => {
            setBusy(false);
            setConfirming(false);
          });
        }}
      >
        {t(locale, ui.wipeConfirm)}
      </button>
      <button className="ghost" type="button" onClick={() => setConfirming(false)}>
        {t(locale, ui.cancel)}
      </button>
    </div>
  );
}

function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

function Shell() {
  const [locale, setLocale] = useState<Locale>(readStoredLocale);
  const [large, setLarge] = useState(() => {
    try {
      return localStorage.getItem('schemesaathi.text') === 'large';
    } catch {
      return false;
    }
  });
  const [screen, setScreen] = useState<'welcome' | 'questions' | 'results' | 'impact'>(() =>
    window.location.hash === '#impact' ? 'impact' : 'welcome',
  );
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [catalog, setCatalog] = useState(startingCopy);
  const [catalogState, setCatalogState] = useState<CatalogState>(() => (catalog.changed > 0 ? 'updated' : 'local'));
  const copy: Map<string, Scheme> = catalog.copy;
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [questionsNote, setQuestionsNote] = useState<string | null>(null);
  const account = useAccount();
  const online = useOnline();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, step]);

  // After a screen change (not on first load), move focus to the new screen's
  // heading so a screen reader announces it. The questions focus their own.
  const firstScreen = useRef(true);
  useEffect(() => {
    if (firstScreen.current) {
      firstScreen.current = false;
      return;
    }
    if (screen === 'questions') return;
    const heading = document.querySelector<HTMLElement>('#main h2');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [screen]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.text = large ? 'large' : 'normal';
    try {
      localStorage.setItem('schemesaathi.locale', locale);
      localStorage.setItem('schemesaathi.text', large ? 'large' : 'normal');
    } catch {
      /* private mode */
    }
  }, [large, locale]);

  useEffect(() => {
    setProfiles(loadProfiles());
    // A shared link opens its results, then the answers leave the address bar.
    const shared = answersFromHash(window.location.hash);
    if (window.location.hash.startsWith('#s=')) window.history.replaceState(null, '', addressWithoutAnswers(window.location));
    const restored = shared ?? (window.location.hash === '#impact' ? null : readCurrent());
    if (restored) {
      rememberCurrent(restored);
      setAnswers(restored);
      setDraft(draftFromAnswers(restored));
      setScreen('results');
    }
  }, []);

  // A link to #impact (from another page, or typed) opens the counts.
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#impact') setScreen('impact');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // The daily wording check runs only once someone reaches their results.
  useEffect(() => {
    if (screen !== 'results') return;
    const storage = safeStorage();
    const cache = readCache(storage);
    const now = Date.now();
    if (!isDue(cache, now)) return;
    const source = catalogSource();
    if (!source) return;
    let live = true;
    void refreshCatalog(source, cache, bundled, CATALOG_VERSION, now).then((result) => {
      if (result.state !== 'unreachable') writeCache(storage, result.cache);
      if (!live) return;
      if (result.state === 'unreachable') {
        setCatalogState('unreachable');
        return;
      }
      const next = applyWording(bundled, result.cache.wording);
      setCatalog(next);
      setCatalogState(next.changed > 0 ? 'updated' : 'local');
    });
    return () => {
      live = false;
    };
  }, [screen]);

  const report = useMemo(() => (answers ? matchSchemes(answers) : null), [answers]);

  // One count per family's results; the samples never count.
  useEffect(() => {
    if (screen !== 'results' || !answers || !report) {
      beginVisit(null);
      return;
    }
    const code = encodeShare(answers);
    if (SAMPLE_CODES.has(code)) {
      beginVisit(null);
      return;
    }
    beginVisit(visitKey(code));
    track(resultsEvents(report, answers.districtId || null));
  }, [answers, report, screen]);

  function show(next: Answers) {
    window.scrollTo(0, 0);
    setAnswers(next);
    setDraft(draftFromAnswers(next));
    setScreen('results');
    setNotice(null);
    rememberCurrent(next);
  }

  function goHome() {
    rememberCurrent(null);
    setScreen('welcome');
    window.history.replaceState(null, '', addressWithoutAnswers(window.location));
  }

  async function wipe() {
    if (account.status.kind === 'signed-in') {
      await Promise.race([account.signOut(), new Promise((resolve) => window.setTimeout(resolve, 5000))]);
    }
    try {
      wipePhone(window.localStorage, window.sessionStorage);
    } catch {
      /* storage blocked: nothing was kept */
    }
    setProfiles([]);
    setAnswers(null);
    setDraft(emptyDraft());
    setStep(0);
    setErrors([]);
    setQuestionsNote(null);
    setScreen('welcome');
    window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo(0, 0);
    setNotice(t(locale, ui.wiped));
  }

  /** A profile from the account: ask again for any sensitive answer that was not kept. */
  function openCloud(profile: CloudProfile) {
    if (profile.leftOut.length === 0) {
      show(profile.answers);
      return;
    }
    setDraft(draftNeedingAnswers(draftFromAnswers(profile.answers), profile.leftOut));
    setErrors([]);
    setStep(3);
    setQuestionsNote(t(locale, ui.askAgain));
    setScreen('questions');
  }

  function nextStep() {
    const found = problemsForStep(draft, step);
    setErrors(found);
    if (found.length > 0) {
      window.setTimeout(() => document.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' }), 0);
      return;
    }
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    const ready = toAnswers(draft);
    if (ready) {
      setQuestionsNote(null);
      show(ready);
    }
  }

  async function shareResult() {
    if (!answers) return;
    const url = `${window.location.origin}${window.location.pathname}#s=${encodeURIComponent(encodeShare(answers))}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: t(locale, ui.appName), url });
        track({ event_type: 'result_shared' });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(url);
      track({ event_type: 'result_shared' });
      setNotice(t(locale, ui.copied));
    } catch {
      window.prompt(t(locale, ui.share), url);
    }
  }

  function save(label: string) {
    if (!answers) return;
    try {
      rememberProfile({
        label: label || (locale === 'ta' ? 'குடும்பம்' : 'Family'),
        locale,
        answers,
      });
      setProfiles(loadProfiles());
      track({ event_type: 'profile_saved' });
      setNotice(t(locale, ui.saved));
    } catch {
      setNotice(t(locale, ui.notSaved));
    }
  }

  const banner = t(locale, catalogState === 'updated' ? ui.remoteBanner : catalogState === 'unreachable' ? ui.remoteError : ui.localBanner);

  return (
    <>
      <a className="skip" href="#main">
        {locale === 'ta' ? 'உள்ளடக்கத்துக்குச் செல்' : 'Skip to content'}
      </a>
      <header className="band no-print">
        <div className="band-inner">
          <div className="brand">
            <div>
              <h1>{t(locale, ui.appName)}</h1>
              <p>{t(locale, ui.appNameSub)}</p>
              <span className="not-gov">{t(locale, ui.notGov)}</span>
            </div>
            <div className="tools">
              <div className="lang" role="group" aria-label={locale === 'ta' ? 'மொழி' : 'Language'}>
                <button type="button" lang="ta" aria-pressed={locale === 'ta'} onClick={() => setLocale('ta')}>
                  தமிழ்
                </button>
                <button type="button" lang="en" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>
                  English
                </button>
              </div>
              <button type="button" aria-pressed={large} onClick={() => setLarge((value) => !value)}>
                {t(locale, large ? ui.smaller : ui.larger)}
              </button>
            </div>
          </div>
        </div>
      </header>
      <main id="main" className="wrap">
        {!online && (
          <p className="banner offline no-print" role="status">
            {t(locale, ui.offline)}
          </p>
        )}
        {screen === 'welcome' && (
          <section className="hero">
            <h2>{t(locale, ui.welcomeTitle)}</h2>
            <p className="lede">{t(locale, ui.welcomeBody)}</p>
            <p className="hint">{t(locale, ui.steps)}</p>
            <div className="stack">
              <button
                className="primary"
                type="button"
                onClick={() => {
                  setScreen('questions');
                  setStep(0);
                  setErrors([]);
                }}
              >
                {t(locale, ui.start)}
              </button>
              <button
                className="secondary"
                type="button"
                onClick={() => {
                  setDraft(draftFromAnswers(selvi));
                  setStep(0);
                  setErrors([]);
                  setScreen('questions');
                }}
              >
                {t(locale, ui.sampleFill)}
              </button>
              <button className="ghost" type="button" onClick={() => show(selvi)}>
                {t(locale, ui.sampleSee)}
              </button>
            </div>
            {notice && screen === 'welcome' && (
              <p className="banner" role="status">
                {notice}
              </p>
            )}
            <p className="panel">{t(locale, ui.freeApply)}</p>
            {profiles.length > 0 && (
              <section className="panel">
                <h2>{t(locale, ui.savedList)}</h2>
                {profiles.map((profile) => (
                  <button key={profile.id} className="ghost" type="button" onClick={() => show(profile.answers)}>
                    {t(locale, ui.open)} {profile.label}
                  </button>
                ))}
              </section>
            )}
            {account.status.kind !== 'off' && (
              <section className="panel">
                {account.status.kind === 'signed-in' ? (
                  <>
                    <h2>{t(locale, ui.account)}</h2>
                    <Account account={account} locale={locale} onOpen={openCloud} />
                  </>
                ) : (
                  <details>
                    <summary>{t(locale, ui.openFromAccount)}</summary>
                    <Account account={account} locale={locale} onOpen={openCloud} />
                  </details>
                )}
              </section>
            )}
          </section>
        )}

        {screen === 'impact' && <Impact locale={locale} />}

        {screen === 'questions' && questionsNote && (
          <p className="banner" role="status">
            {questionsNote}
          </p>
        )}
        {screen === 'questions' && (
          <Questions
            locale={locale}
            step={step}
            draft={draft}
            errors={errors}
            onChange={(next) => {
              setDraft(next);
              setErrors([]);
            }}
            onBack={() => {
              if (step === 0) setScreen('welcome');
              else setStep(step - 1);
            }}
            onNext={nextStep}
          />
        )}

        {screen === 'results' && report && (
          <Results
            locale={locale}
            report={report}
            copy={copy}
            banner={banner}
            profiles={profiles}
            notice={notice}
            onEdit={() => {
              setScreen('questions');
              setStep(3);
            }}
            onAgain={() => {
              setDraft(emptyDraft());
              setAnswers(null);
              setStep(0);
              setErrors([]);
              setScreen('questions');
              rememberCurrent(null);
            }}
            onSave={save}
            onOpen={(profile) => show(profile.answers)}
            onForget={(id) => setProfiles(forgetProfile(id))}
            onShare={() => void shareResult()}
            account={(label) => (
              <div className="stack account">
                <h3>{t(locale, ui.account)}</h3>
                <Account account={account} locale={locale} onOpen={openCloud} answers={answers ?? undefined} label={label} />
              </div>
            )}
          />
        )}

        {screen !== 'welcome' && (
          <p className="no-print">
            <button
              className="ghost"
              type="button"
              onClick={goHome}
            >
              {t(locale, ui.backHome)}
            </button>
          </p>
        )}
        <footer className="site">
          <p>{t(locale, ui.reviewed)}</p>
          <WipePhone locale={locale} onWipe={wipe} />
          {screen !== 'impact' && (
            <p className="no-print">
              <a
                href="#impact"
                onClick={(event) => {
                  event.preventDefault();
                  window.history.replaceState(null, '', '#impact');
                  setScreen('impact');
                }}
              >
                {t(locale, ui.impactLink)}
              </a>
            </p>
          )}
        </footer>
      </main>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Shell />
    </ErrorBoundary>
  );
}
