import { useEffect, useMemo, useState } from 'react';
import { schemes } from './data/schemes';
import type { Scheme } from './data/scheme';
import { selvi } from './data/samples';
import type { Locale } from './data/text';
import { draftFromAnswers, emptyDraft, problemsForStep, toAnswers, type Draft, type FieldError } from './engine/draft';
import { matchSchemes } from './engine/match';
import { decodeShare, encodeShare } from './engine/shareCode';
import type { Answers } from './engine/types';
import { copy as ui, t } from './i18n';
import { configureAmplify } from './lib/configure';
import { forgetProfile, loadProfiles, rememberProfile, type SavedProfile } from './lib/profiles';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Questions } from './components/Questions';
import { Results } from './components/Results';

type CloudModule = typeof import('./lib/cloud');

function authErrorName(error: unknown): string {
  if (error && typeof error === 'object' && 'name' in error) return String(error.name);
  return 'Unknown';
}
type CloudState = 'checking' | 'local' | 'ready' | 'remote' | 'sync-failed';
type AuthMode = 'signin' | 'signup' | 'confirm';

const bundled = new Map(schemes.map((scheme) => [scheme.id, scheme]));

function readStoredLocale(): Locale {
  try {
    return localStorage.getItem('schemesaathi.locale') === 'en' ? 'en' : 'ta';
  } catch {
    return 'ta';
  }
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
  const [screen, setScreen] = useState<'welcome' | 'questions' | 'results'>('welcome');
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [copy, setCopy] = useState<Map<string, Scheme>>(bundled);
  const [cloudState, setCloudState] = useState<CloudState>('checking');
  const [cloud, setCloud] = useState<CloudModule | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [editor, setEditor] = useState(false);
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, step]);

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
    const hash = window.location.hash;
    if (hash.startsWith('#s=')) {
      const decoded = decodeShare(decodeURIComponent(hash.slice(3)));
      if (decoded) {
        setAnswers(decoded);
        setDraft(draftFromAnswers(decoded));
        setScreen('results');
      }
    }
  }, []);

  useEffect(() => {
    let cancel = false;
    void (async () => {
      const configured = await configureAmplify();
      if (!configured || cancel) {
        setCloudState('local');
        return;
      }
      const module = await import('./lib/cloud');
      if (cancel) return;
      setCloud(module);
      const current = await module.currentEmail();
      if (!cancel) setEmail(current);
      if (current) {
        const groups = await module.currentGroups();
        if (!cancel) setEditor(groups.includes('catalog-editors'));
      }
      const remote = await module.loadRemoteCopy();
      if (cancel) return;
      setCopy(remote.copy);
      setCloudState(remote.error ? 'sync-failed' : remote.overridden > 0 ? 'remote' : 'ready');
    })();
    return () => {
      cancel = true;
    };
  }, []);

  const report = useMemo(() => (answers ? matchSchemes(answers) : null), [answers]);

  function show(next: Answers) {
    window.scrollTo(0, 0);
    setAnswers(next);
    setDraft(draftFromAnswers(next));
    setScreen('results');
    setNotice(null);
    const share = encodeShare(next);
    window.history.replaceState(null, '', `#s=${encodeURIComponent(share)}`);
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
    if (ready) show(ready);
  }

  async function shareResult() {
    if (!answers) return;
    const url = `${window.location.origin}${window.location.pathname}#s=${encodeURIComponent(encodeShare(answers))}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: t(locale, ui.appName), url });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice(t(locale, ui.copied));
    } catch {
      window.prompt(t(locale, ui.share), url);
    }
  }

  function save(label: string) {
    if (!answers) return;
    try {
      const saved = rememberProfile({
        label: label || (locale === 'ta' ? 'குடும்பம்' : 'Family'),
        locale,
        answers,
      });
      setProfiles(loadProfiles());
      setNotice(t(locale, ui.saved));
      if (cloud && email) {
        void cloud
          .saveRemoteProfile({
            label: saved.label,
            locale,
            answersJson: JSON.stringify(answers),
            shareCode: saved.shareCode,
          })
          .then((result) => {
            if (!result.ok) setNotice(result.message);
          });
      }
    } catch {
      setNotice(t(locale, ui.authErrors.NetworkError));
    }
  }

  async function refreshSession(module: CloudModule) {
    const current = await module.currentEmail();
    setEmail(current);
    if (current) setEditor((await module.currentGroups()).includes('catalog-editors'));
  }

  async function submitAuth() {
    if (!cloud) return;
    setAuthError(null);
    if (!authEmail.includes('@') || password.length < 8) {
      setAuthError(t(locale, ui.authErrors.empty));
      return;
    }
    try {
      const auth = await import('aws-amplify/auth');
      if (authMode === 'signup') {
        await auth.signUp({
          username: authEmail.trim(),
          password,
          options: { userAttributes: { email: authEmail.trim() } },
        });
        setAuthMode('confirm');
        return;
      }
      if (authMode === 'confirm') {
        if (!code.trim()) {
          setAuthError(t(locale, ui.authErrors.CodeMismatchException));
          return;
        }
        await auth.confirmSignUp({ username: authEmail.trim(), confirmationCode: code.trim() });
        await auth.signIn({ username: authEmail.trim(), password });
        await refreshSession(cloud);
        setPassword('');
        setCode('');
        return;
      }
      const signed = await auth.signIn({ username: authEmail.trim(), password });
      if (signed.nextStep.signInStep === 'CONFIRM_SIGN_UP') {
        setAuthMode('confirm');
        return;
      }
      await refreshSession(cloud);
      setPassword('');
    } catch (error) {
      const name = authErrorName(error);
      const known = ui.authErrors[name as keyof typeof ui.authErrors];
      setAuthError(t(locale, known ?? ui.authErrors.unknown));
    }
  }

  async function signOut() {
    if (!cloud) return;
    const auth = await import('aws-amplify/auth');
    await auth.signOut();
    setEmail(null);
    setEditor(false);
  }

  async function publish() {
    if (!cloud) return;
    const result = await cloud.publishCatalog();
    setNotice(result.ok ? `${t(locale, ui.published)} (${result.count})` : result.message);
    if (result.ok) {
      const remote = await cloud.loadRemoteCopy();
      setCopy(remote.copy);
      setCloudState(remote.overridden > 0 ? 'remote' : 'ready');
    }
  }

  const banner =
    cloudState === 'sync-failed'
      ? t(locale, ui.remoteError)
      : cloudState === 'remote'
        ? t(locale, ui.remoteBanner)
        : t(locale, ui.localBanner);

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
                <button type="button" aria-pressed={locale === 'ta'} onClick={() => setLocale('ta')}>
                  தமிழ்
                </button>
                <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>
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
          </section>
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
              window.history.replaceState(null, '', window.location.pathname);
            }}
            onSave={save}
            onOpen={(profile) => show(profile.answers)}
            onForget={(id) => setProfiles(forgetProfile(id))}
            onShare={() => void shareResult()}
          >
            <div className="stack" style={{ marginTop: '1rem' }}>
              <h3>{t(locale, ui.account)}</h3>
              <p className="hint">{t(locale, cloud ? ui.accountBody : ui.accountOff)}</p>
              {email && (
                <p>
                  {t(locale, ui.signedIn)}: {email}
                </p>
              )}
              {cloud && !email && (
                <>
                  {authError && (
                    <p className="alert" role="alert">
                      {authError}
                    </p>
                  )}
                  <label className="field">
                    {t(locale, ui.email)}
                    <input type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} />
                  </label>
                  <label className="field">
                    {t(locale, ui.password)}
                    <input
                      type="password"
                      autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <span className="hint">{t(locale, ui.passwordHint)}</span>
                  </label>
                  {authMode === 'confirm' && (
                    <label className="field">
                      {t(locale, ui.code)}
                      <input value={code} inputMode="numeric" onChange={(event) => setCode(event.target.value)} />
                    </label>
                  )}
                  <button className="secondary" type="button" onClick={() => void submitAuth()}>
                    {t(locale, authMode === 'signin' ? ui.enter : authMode === 'signup' ? ui.create : ui.confirmCode)}
                  </button>
                  <button
                    className="ghost"
                    type="button"
                    onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                  >
                    {t(locale, authMode === 'signin' ? ui.needAccount : ui.haveAccount)}
                  </button>
                </>
              )}
              {cloud && email && (
                <button className="ghost" type="button" onClick={() => void signOut()}>
                  {t(locale, ui.signOut)}
                </button>
              )}
              {editor && (
                <button className="secondary" type="button" onClick={() => void publish()}>
                  {t(locale, ui.publish)}
                </button>
              )}
              {cloud && email && !editor && <p className="fine">{t(locale, ui.editorOnly)}</p>}
            </div>
          </Results>
        )}

        {screen !== 'welcome' && (
          <p className="no-print">
            <button
              className="ghost"
              type="button"
              onClick={() => {
                setScreen('welcome');
                window.history.replaceState(null, '', window.location.pathname);
              }}
            >
              {t(locale, ui.backHome)}
            </button>
          </p>
        )}
        <footer className="site">
          <p>{t(locale, ui.reviewed)}</p>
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
