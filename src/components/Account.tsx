import { useCallback, useEffect, useId, useState } from 'react';
import type { Locale } from '../data/text';
import { redactForCloud } from '../engine/privacy';
import { encodeShare } from '../engine/shareCode';
import type { Answers } from '../engine/types';
import { checkEmail, copy as ui, t } from '../i18n';
import {
  currentUser,
  deleteAllCloudProfiles,
  deleteCloudProfile,
  hadAccount,
  isEditor,
  listCloudProfiles,
  publishCatalog,
  resendVerification,
  saveCloudProfile,
  signIn,
  signOut,
  signUp,
  type AccountUser,
  type CloudProfile,
} from '../lib/account';
import { formProblem, type AuthProblem } from '../lib/authProblems';
import { backendConfigured, isAuthCallback } from '../lib/backend';
import { track } from '../lib/impact';

export const PROJECT_URL = 'https://github.com/Jayeskumar/schemesaathi';

export type AccountStatus =
  | { kind: 'off' }
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'verify'; email: string }
  | { kind: 'signed-in'; user: AccountUser; editor: boolean };

export type AccountApi = ReturnType<typeof useAccount>;

/** Account state for the whole page. It contacts the backend only when there is a reason to. */
export function useAccount() {
  const [status, setStatus] = useState<AccountStatus>(backendConfigured ? { kind: 'idle' } : { kind: 'off' });
  const [profiles, setProfiles] = useState<CloudProfile[] | null>(null);

  const refreshProfiles = useCallback(async () => {
    const result = await listCloudProfiles();
    setProfiles(result.ok ? result.value : []);
    return result;
  }, []);

  const adopt = useCallback(
    async (user: AccountUser | null) => {
      if (!user) {
        setStatus({ kind: 'idle' });
        setProfiles(null);
        return;
      }
      setStatus({ kind: 'signed-in', user, editor: false });
      void refreshProfiles();
      const editor = await isEditor(user.id);
      if (editor) setStatus({ kind: 'signed-in', user, editor });
    },
    [refreshProfiles],
  );

  useEffect(() => {
    if (!backendConfigured) return;
    if (!hadAccount() && !isAuthCallback(window.location.search)) return;
    setStatus({ kind: 'checking' });
    void currentUser().then(adopt);
  }, [adopt]);

  return {
    status,
    profiles,
    refreshProfiles,
    async signUp(email: string, password: string): Promise<AuthProblem | null> {
      const result = await signUp(email, password, `${window.location.origin}/`);
      if (!result.ok) return result.problem;
      if (result.value.signedIn) await adopt(await currentUser());
      else setStatus({ kind: 'verify', email: email.trim() });
      return null;
    },
    async signIn(email: string, password: string): Promise<AuthProblem | null> {
      const result = await signIn(email, password);
      if (!result.ok) return result.problem;
      await adopt(result.value);
      return null;
    },
    async resend(email: string): Promise<AuthProblem | null> {
      const result = await resendVerification(email, `${window.location.origin}/`);
      return result.ok ? null : result.problem;
    },
    async signOut() {
      await signOut();
      setStatus({ kind: 'idle' });
      setProfiles(null);
    },
    backToForm() {
      setStatus({ kind: 'idle' });
    },
  };
}

function AuthForm({ account, locale }: { account: AccountApi; locale: Locale }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<AuthProblem | null>(null);
  const [busy, setBusy] = useState(false);
  const errorId = useId();
  const hintId = useId();

  async function submit() {
    const local = formProblem(email, password);
    setProblem(local);
    if (local) return;
    setBusy(true);
    const found = mode === 'signup' ? await account.signUp(email, password) : await account.signIn(email, password);
    setBusy(false);
    setProblem(found);
    if (!found) setPassword('');
  }

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      aria-describedby={problem ? errorId : undefined}
    >
      {problem && (
        <p className="alert" role="alert" id={errorId}>
          {t(locale, ui.authErrors[problem])}
        </p>
      )}
      <label className="field">
        {t(locale, ui.email)}
        <input
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          aria-invalid={problem === 'badEmail' || problem === 'empty'}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label className="field">
        {t(locale, ui.password)}
        <input
          type="password"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          value={password}
          aria-describedby={hintId}
          aria-invalid={problem === 'shortPassword' || problem === 'wrongPassword'}
          onChange={(event) => setPassword(event.target.value)}
        />
        <span className="hint" id={hintId}>
          {t(locale, ui.passwordHint)}
        </span>
      </label>
      {mode === 'signup' && <p className="fine">{t(locale, ui.emailInEnglish)}</p>}
      <button className="secondary" type="submit" disabled={busy} aria-busy={busy}>
        {t(locale, mode === 'signin' ? ui.enter : ui.create)}
      </button>
      <button
        className="ghost"
        type="button"
        onClick={() => {
          setMode(mode === 'signin' ? 'signup' : 'signin');
          setProblem(null);
        }}
      >
        {t(locale, mode === 'signin' ? ui.needAccount : ui.haveAccount)}
      </button>
    </form>
  );
}

function Verify({ account, locale, email }: { account: AccountApi; locale: Locale; email: string }) {
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div className="stack">
      <p role="status">{checkEmail(locale, email)}</p>
      <p className="fine">{t(locale, ui.emailInEnglish)}</p>
      {message && <p className="fine">{message}</p>}
      <button
        className="secondary"
        type="button"
        onClick={() =>
          void account.resend(email).then((problem) => setMessage(t(locale, problem ? ui.authErrors[problem] : ui.resent)))
        }
      >
        {t(locale, ui.resend)}
      </button>
      <button className="ghost" type="button" onClick={account.backToForm}>
        {t(locale, ui.enter)}
      </button>
    </div>
  );
}

function CloudList({
  account,
  locale,
  onOpen,
}: {
  account: AccountApi;
  locale: Locale;
  onOpen: (profile: CloudProfile) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { status, profiles } = account;
  if (status.kind !== 'signed-in') return null;

  return (
    <div className="stack">
      <h4>{t(locale, ui.inAccount)}</h4>
      {profiles === null && <p className="fine">{t(locale, ui.checking)}</p>}
      {profiles?.length === 0 && <p className="fine">{t(locale, ui.noneInAccount)}</p>}
      {profiles && profiles.length > 0 && (
        <ul className="plain-list">
          {profiles.map((profile) => (
            <li key={profile.id} className="row">
              <button type="button" className="ghost" onClick={() => onOpen(profile)}>
                {t(locale, ui.open)} {profile.label}
              </button>
              <button
                type="button"
                className="ghost"
                aria-label={`${t(locale, ui.remove)} ${profile.label}`}
                onClick={() =>
                  void deleteCloudProfile(profile.id).then((result) => {
                    if (!result.ok) setMessage(t(locale, ui.authErrors[result.problem]));
                    void account.refreshProfiles();
                  })
                }
              >
                {t(locale, ui.remove)}
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && (
        <p className="fine" role="status">
          {message}
        </p>
      )}
      {profiles && profiles.length > 0 && !confirming && (
        <button className="ghost" type="button" onClick={() => setConfirming(true)}>
          {t(locale, ui.deleteAll)}
        </button>
      )}
      {confirming && (
        <div className="row">
          <button
            className="danger"
            type="button"
            onClick={() =>
              void deleteAllCloudProfiles(status.user.id).then((result) => {
                setConfirming(false);
                setMessage(t(locale, result.ok ? ui.deletedAll : ui.authErrors[result.problem]));
                void account.refreshProfiles();
              })
            }
          >
            {t(locale, ui.deleteAllConfirm)}
          </button>
          <button className="ghost" type="button" onClick={() => setConfirming(false)}>
            {t(locale, ui.cancel)}
          </button>
        </div>
      )}
      <p className="fine">
        {t(locale, ui.closeAccount)}{' '}
        <a href={PROJECT_URL} target="_blank" rel="noreferrer">
          {t(locale, ui.projectPage)}
          <span className="sr-only"> ({t(locale, ui.newTab)})</span>
        </a>
      </p>
    </div>
  );
}

type Props = {
  account: AccountApi;
  locale: Locale;
  onOpen: (profile: CloudProfile) => void;
  /** On the results screen: the answers a copy would be made from. */
  answers?: Answers;
  label?: string;
};

export function Account({ account, locale, onOpen, answers, label = '' }: Props) {
  const [keepSensitive, setKeepSensitive] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const { status } = account;

  if (status.kind === 'off') {
    return <p className="hint">{t(locale, ui.accountOff)}</p>;
  }

  async function keepCopy() {
    if (!answers) return;
    const { answers: copyAnswers, leftOut } = redactForCloud(answers, keepSensitive);
    const result = await saveCloudProfile({
      label: label || (locale === 'ta' ? 'குடும்பம்' : 'Family'),
      locale,
      shareCode: encodeShare(copyAnswers),
      leftOut,
    });
    setMessage(t(locale, result.ok ? ui.copyKept : ui.authErrors[result.problem]));
    if (result.ok) {
      track({ event_type: 'profile_saved' });
      void account.refreshProfiles();
    }
  }

  return (
    <div className="stack">
      <p className="hint">{t(locale, ui.accountBody)}</p>
      {status.kind === 'checking' && <p role="status">{t(locale, ui.checking)}</p>}
      {status.kind === 'idle' && <AuthForm account={account} locale={locale} />}
      {status.kind === 'verify' && <Verify account={account} locale={locale} email={status.email} />}
      {status.kind === 'signed-in' && (
        <>
          <p>
            {t(locale, ui.signedIn)}: <span lang="en">{status.user.email}</span>
          </p>
          {answers && (
            <div className="stack">
              <label className="tick">
                <input type="checkbox" checked={keepSensitive} onChange={(event) => setKeepSensitive(event.target.checked)} />
                <span>
                  {t(locale, ui.keepSensitive)}
                  <span className="hint block">{t(locale, ui.keepSensitiveHint)}</span>
                </span>
              </label>
              <button className="secondary" type="button" onClick={() => void keepCopy()}>
                {t(locale, ui.keepCopy)}
              </button>
              {message && <p role="status">{message}</p>}
            </div>
          )}
          <CloudList account={account} locale={locale} onOpen={onOpen} />
          {status.editor && (
            <button
              className="secondary"
              type="button"
              disabled={publishing}
              onClick={() => {
                setPublishing(true);
                void publishCatalog().then((result) => {
                  setPublishing(false);
                  setMessage(result.ok ? `${t(locale, ui.published)} (${result.value})` : t(locale, ui.authErrors[result.problem]));
                });
              }}
            >
              {t(locale, ui.publish)}
            </button>
          )}
          <button className="ghost" type="button" onClick={() => void account.signOut()}>
            {t(locale, ui.signOut)}
          </button>
        </>
      )}
    </div>
  );
}
