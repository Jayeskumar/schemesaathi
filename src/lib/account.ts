import type { Locale } from '../data/text';
import { CATALOG_VERSION, REVIEWED_ON } from '../data/scheme';
import { schemes } from '../data/schemes';
import { decodeShare } from '../engine/shareCode';
import { isSensitiveKey, type SensitiveKey } from '../engine/privacy';
import type { Answers } from '../engine/types';
import { authProblem, type AuthProblem } from './authProblems';
import { backend } from './backend';
import type { Json } from './db.types';

export type AccountUser = { id: string; email: string | null };

export type CloudProfile = {
  id: string;
  label: string;
  locale: Locale;
  answers: Answers;
  leftOut: SensitiveKey[];
  updatedAt: string;
};

export type Outcome<T = undefined> = { ok: true; value: T } | { ok: false; problem: AuthProblem };

const done = { ok: true, value: undefined } as const;

const HINT = 'schemesaathi.account';

/** A flag, not the email: tells the next visit to look for a session. */
export function hadAccount(): boolean {
  try {
    return localStorage.getItem(HINT) === '1';
  } catch {
    return false;
  }
}

function rememberAccount(on: boolean): void {
  try {
    if (on) localStorage.setItem(HINT, '1');
    else localStorage.removeItem(HINT);
  } catch {
    /* private mode */
  }
}

function fail(problem: AuthProblem): { ok: false; problem: AuthProblem } {
  return { ok: false, problem };
}

async function client() {
  const pending = backend();
  if (!pending) throw new Error('no backend');
  return pending;
}

export async function currentUser(): Promise<AccountUser | null> {
  try {
    const { data } = await (await client()).auth.getSession();
    const user = data.session?.user;
    rememberAccount(Boolean(user));
    return user ? { id: user.id, email: user.email ?? null } : null;
  } catch {
    return null;
  }
}

/**
 * Creates the account. With verification required the backend returns no
 * session: the person opens the emailed link, which comes back to this page.
 * No name is asked for; the backend needs one, so it gets a neutral word.
 */
export async function signUp(email: string, password: string, callbackURL: string): Promise<Outcome<{ signedIn: boolean }>> {
  try {
    const { data, error } = await (await client()).auth.signUp.email({
      email: email.trim(),
      password,
      name: 'SchemeSaathi user',
      callbackURL,
    });
    if (error) return fail(authProblem(error) ?? 'unknown');
    if (data.session) rememberAccount(true);
    return { ok: true, value: { signedIn: Boolean(data.session) } };
  } catch {
    return fail('network');
  }
}

export async function signIn(email: string, password: string): Promise<Outcome<AccountUser>> {
  try {
    const backendClient = await client();
    const { error } = await backendClient.auth.signIn.email({ email: email.trim(), password });
    if (error) return fail(authProblem(error) ?? 'unknown');
    const user = await currentUser();
    return user ? { ok: true, value: user } : fail('unknown');
  } catch {
    return fail('network');
  }
}

export async function resendVerification(email: string, callbackURL: string): Promise<Outcome> {
  try {
    const { error } = await (await client()).auth.resendVerificationEmail({ email: email.trim(), callbackURL });
    return error ? fail(authProblem(error) ?? 'unknown') : done;
  } catch {
    return fail('network');
  }
}

export async function signOut(): Promise<void> {
  rememberAccount(false);
  try {
    await (await client()).auth.signOut();
  } catch {
    /* the local flag is gone either way */
  }
}

export async function isEditor(userId: string): Promise<boolean> {
  try {
    const { data } = await (await client()).from('catalog_editors').select('user_id').eq('user_id', userId).maybeSingle();
    return Boolean(data);
  } catch {
    return false;
  }
}

/** Parses rows defensively: a row that does not decode is skipped, not shown half-filled. */
export function cloudProfilesFromRows(
  rows: { id: string; label: string; locale: string; share_code: string; left_out: string[] | null; updated_at: string }[],
): CloudProfile[] {
  const out: CloudProfile[] = [];
  for (const row of rows) {
    const answers = decodeShare(row.share_code);
    if (!answers) continue;
    out.push({
      id: row.id,
      label: row.label,
      locale: row.locale === 'en' ? 'en' : 'ta',
      answers,
      leftOut: (row.left_out ?? []).filter(isSensitiveKey),
      updatedAt: row.updated_at,
    });
  }
  return out;
}

export async function listCloudProfiles(): Promise<Outcome<CloudProfile[]>> {
  try {
    const { data, error } = await (await client())
      .from('household_profiles')
      .select('id, label, locale, share_code, left_out, updated_at')
      .order('updated_at', { ascending: false });
    if (error) return fail('network');
    return { ok: true, value: cloudProfilesFromRows(data ?? []) };
  } catch {
    return fail('network');
  }
}

export async function saveCloudProfile(input: {
  label: string;
  locale: Locale;
  shareCode: string;
  leftOut: SensitiveKey[];
}): Promise<Outcome> {
  try {
    const { error } = await (await client()).from('household_profiles').insert({
      label: input.label.trim().slice(0, 60) || 'Family',
      locale: input.locale,
      share_code: input.shareCode,
      left_out: input.leftOut,
    });
    return error ? fail(error.code === '23514' ? 'tooMany' : 'network') : done;
  } catch {
    return fail('network');
  }
}

export async function deleteCloudProfile(id: string): Promise<Outcome> {
  try {
    const { error } = await (await client()).from('household_profiles').delete().eq('id', id);
    return error ? fail('network') : done;
  } catch {
    return fail('network');
  }
}

/** Deletes every profile this account saved. Row level security limits it to the caller's rows. */
export async function deleteAllCloudProfiles(userId: string): Promise<Outcome> {
  try {
    const { error } = await (await client()).from('household_profiles').delete().eq('owner_id', userId);
    return error ? fail('network') : done;
  } catch {
    return fail('network');
  }
}

/** Editors only (row level security refuses anyone else): publish the bundled catalog's wording. */
export async function publishCatalog(): Promise<Outcome<number>> {
  try {
    const backendClient = await client();
    const rows = schemes.map((scheme) => ({
      scheme_key: scheme.id,
      catalog_version: CATALOG_VERSION,
      category: scheme.category,
      source_url: scheme.sourceUrl,
      payload: JSON.parse(JSON.stringify(scheme)) as Json,
    }));
    const { error } = await backendClient.from('schemes').upsert(rows, { onConflict: 'scheme_key' });
    if (error) return fail('unknown');
    const meta = await backendClient
      .from('catalog_meta')
      .update({ catalog_version: CATALOG_VERSION, reviewed_on: REVIEWED_ON })
      .eq('id', 1);
    if (meta.error) return fail('unknown');
    return { ok: true, value: rows.length };
  } catch {
    return fail('network');
  }
}
