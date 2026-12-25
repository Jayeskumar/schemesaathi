import { describe, expect, it } from 'vitest';
import { selvi } from '../data/samples';
import { encodeShare } from '../engine/shareCode';
import { addressWithoutAnswers, answersFromHash, CURRENT_KEY, readCurrent, rememberCurrent, wipePhone } from './onPhone';

function memory(entries: Record<string, string> = {}) {
  const map = new Map(Object.entries(entries));
  return {
    map,
    get length() {
      return map.size;
    },
    key: (index: number) => [...map.keys()][index] ?? null,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  };
}

describe('answers on screen', () => {
  it('survive a reload in the same tab, and go when cleared', () => {
    const store = memory();
    rememberCurrent(selvi, store);
    expect(store.map.get(CURRENT_KEY)).toBe(encodeShare(selvi));
    expect(readCurrent(store)).toEqual(selvi);
    rememberCurrent(null, store);
    expect(readCurrent(store)).toBeNull();
    expect(readCurrent(memory({ [CURRENT_KEY]: 'ss1.broken!' }))).toBeNull();
  });

  it('open from a shared link, which is then taken out of the address', () => {
    expect(answersFromHash(`#s=${encodeURIComponent(encodeShare(selvi))}`)).toEqual(selvi);
    expect(answersFromHash('#impact')).toBeNull();
    expect(answersFromHash('#s=%E0%A4')).toBeNull();
    expect(addressWithoutAnswers({ pathname: '/', search: '?amplifygen3_code=x' })).toBe('/?amplifygen3_code=x');
  });
});

describe('delete everything on this phone', () => {
  it('removes families, answers, sign-in and counting choice, and keeps language and text size', () => {
    const local = memory({
      'schemesaathi.locale': 'ta',
      'schemesaathi.text': 'large',
      'schemesaathi.profiles.v1': '[]',
      'schemesaathi.account': '1',
      'schemesaathi.count': 'off',
      'schemesaathi.catalog.v1': '{}',
      'amplifygen3.auth.session': 'token-from-the-sdk',
    });
    const tab = memory({ [CURRENT_KEY]: encodeShare(selvi) });
    expect(wipePhone(local, tab)).toBe(6);
    expect([...local.map.keys()]).toEqual(['schemesaathi.locale', 'schemesaathi.text']);
    expect(tab.map.size).toBe(0);
    expect(wipePhone(undefined, undefined)).toBe(0);
  });
});
