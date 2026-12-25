import { describe, expect, it } from 'vitest';
import { selvi } from '../data/samples';
import { copy as ui } from '../i18n';
import { encodeShare } from '../engine/shareCode';
import { cloudProfilesFromRows } from './account';
import { authProblem, formProblem } from './authProblems';
import { backend, backendConfigured, isAuthCallback } from './backend';
import { backendOrigin, readBackendConfig } from './backendConfig';

describe('backend config', () => {
  it('stays off without both values, so tests and forks never call out', () => {
    expect(backendConfigured).toBe(false);
    expect(backend()).toBeNull();
    expect(readBackendConfig('', 'key')).toBeNull();
    expect(readBackendConfig('https://b.example', '')).toBeNull();
    expect(readBackendConfig(undefined, undefined)).toBeNull();
  });

  it('accepts https, and plain http only for the local stack', () => {
    expect(readBackendConfig('https://abc.backend.amplify.app/', ' pk ')).toEqual({ url: 'https://abc.backend.amplify.app', key: 'pk' });
    expect(readBackendConfig('http://localhost:3001', 'hpk_v1.local')).toEqual({ url: 'http://localhost:3001', key: 'hpk_v1.local' });
    expect(readBackendConfig('http://abc.backend.amplify.app', 'pk')).toBeNull();
    expect(readBackendConfig('https://user:pass@abc.example', 'pk')).toBeNull();
    expect(readBackendConfig('not a url', 'pk')).toBeNull();
  });

  it('gives the origin for connect-src', () => {
    expect(backendOrigin(readBackendConfig('https://abc.backend.amplify.app/x', 'pk'))).toBe('https://abc.backend.amplify.app');
    expect(backendOrigin(null)).toBeNull();
  });

  it('recognises a return from an email or sign-in link', () => {
    expect(isAuthCallback('?amplifygen3_code=abc')).toBe(true);
    expect(isAuthCallback('?x=1&amplifygen3_resume=abc')).toBe(true);
    expect(isAuthCallback('?s=ss1.abc')).toBe(false);
    expect(isAuthCallback('')).toBe(false);
  });
});

describe('auth problems', () => {
  it('maps backend codes, never messages, to a sentence in both languages', () => {
    expect(authProblem({ code: 'INVALID_EMAIL_OR_PASSWORD', status: 401 })).toBe('wrongPassword');
    expect(authProblem({ code: 'PASSWORD_TOO_SHORT', status: 400 })).toBe('shortPassword');
    expect(authProblem({ code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL', status: 422 })).toBe('exists');
    expect(authProblem({ code: 'EMAIL_NOT_VERIFIED', status: 403 })).toBe('notVerified');
    expect(authProblem({ code: 'over_request_rate_limit', status: 429 })).toBe('tooMany');
    expect(authProblem({ code: 'DATABASE_UNAVAILABLE', status: 503 })).toBe('network');
    expect(authProblem({ status: 0 })).toBe('network');
    expect(authProblem({ code: 'SOMETHING_NEW', status: 400 })).toBe('unknown');
    expect(authProblem(null)).toBeNull();
    for (const key of ['empty', 'badEmail', 'shortPassword', 'wrongPassword', 'exists', 'notVerified', 'tooMany', 'network', 'unknown'] as const) {
      expect(ui.authErrors[key].ta.length).toBeGreaterThan(5);
      expect(ui.authErrors[key].en.length).toBeGreaterThan(5);
    }
  });

  it('checks the form before sending anything', () => {
    expect(formProblem('', 'x')).toBe('empty');
    expect(formProblem('amma@', 'longenough')).toBe('badEmail');
    expect(formProblem('amma@mail.example', 'short')).toBe('shortPassword');
    expect(formProblem(' amma@mail.example ', 'a longer phrase')).toBeNull();
  });
});

describe('profiles read from the account', () => {
  it('decodes good rows and skips any row that does not decode', () => {
    const rows = [
      { id: '1', label: 'Amma', locale: 'ta', share_code: encodeShare(selvi), left_out: ['marital', 'community', 'bogus'], updated_at: '2027-01-01' },
      { id: '2', label: 'Broken', locale: 'en', share_code: 'ss1.!!!', left_out: [], updated_at: '2027-01-01' },
      { id: '3', label: 'Old', locale: 'xx', share_code: encodeShare(selvi), left_out: null, updated_at: '2027-01-01' },
    ];
    const profiles = cloudProfilesFromRows(rows);
    expect(profiles.map((profile) => profile.id)).toEqual(['1', '3']);
    expect(profiles[0]?.answers).toEqual(selvi);
    expect(profiles[0]?.leftOut).toEqual(['marital', 'community']);
    expect(profiles[1]?.locale).toBe('ta');
    expect(profiles[1]?.leftOut).toEqual([]);
  });
});
