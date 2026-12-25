import { decodeShare, encodeShare } from '../engine/shareCode';
import type { Answers } from '../engine/types';

/**
 * What this app keeps on the phone, and how to remove it.
 *
 * The answers on screen live in sessionStorage, for this tab only, so a
 * reload keeps the results but closing the tab forgets them. They are no
 * longer written into the address bar, where browser history and sync would
 * keep them; a link carries them only when the person chooses Share.
 */

export const CURRENT_KEY = 'schemesaathi.current';

/** Kept by "Delete everything": the language and text size are not about the family. */
export const KEPT_ON_WIPE: ReadonlySet<string> = new Set(['schemesaathi.locale', 'schemesaathi.text']);

type KeyStore = Pick<Storage, 'length' | 'key' | 'removeItem'>;

function session(): Storage | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

export function rememberCurrent(answers: Answers | null, store: Pick<Storage, 'setItem' | 'removeItem'> | undefined = session()): void {
  try {
    if (answers) store?.setItem(CURRENT_KEY, encodeShare(answers));
    else store?.removeItem(CURRENT_KEY);
  } catch {
    /* private mode: a reload starts again */
  }
}

export function readCurrent(store: Pick<Storage, 'getItem'> | undefined = session()): Answers | null {
  try {
    const code = store?.getItem(CURRENT_KEY);
    return code ? decodeShare(code) : null;
  } catch {
    return null;
  }
}

/** Answers from a shared link's #s= part, if any. */
export function answersFromHash(hash: string): Answers | null {
  if (!hash.startsWith('#s=')) return null;
  try {
    return decodeShare(decodeURIComponent(hash.slice(3)));
  } catch {
    return null;
  }
}

/** The address without the answers: keeps the path and any sign-in callback query. */
export function addressWithoutAnswers(location: Pick<Location, 'pathname' | 'search'>): string {
  return `${location.pathname}${location.search}`;
}

function keys(store: KeyStore): string[] {
  const found: string[] = [];
  for (let index = 0; index < store.length; index += 1) {
    const key = store.key(index);
    if (key !== null) found.push(key);
  }
  return found;
}

/**
 * Removes everything this site keeps on the phone except the language and
 * text size: saved families, the answers on screen, the account sign-in, the
 * cached catalog wording and the counting choice. Returns how many items went.
 */
export function wipePhone(local: KeyStore | undefined, sessionStore: KeyStore | undefined): number {
  let removed = 0;
  for (const store of [local, sessionStore]) {
    if (!store) continue;
    for (const key of keys(store)) {
      if (store === local && KEPT_ON_WIPE.has(key)) continue;
      store.removeItem(key);
      removed += 1;
    }
  }
  return removed;
}
