import type { Locale } from '../data/text';
import { decodeShare, encodeShare } from '../engine/shareCode';
import type { Answers } from '../engine/types';

export type SavedProfile = {
  id: string;
  label: string;
  locale: Locale;
  answers: Answers;
  shareCode: string;
  savedAt: string;
  remoteId?: string;
};

const KEY = 'schemesaathi.profiles.v1';

function read(): SavedProfile[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedProfile[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && decodeShare(item.shareCode));
  } catch {
    return [];
  }
}

function write(profiles: SavedProfile[]): void {
  localStorage.setItem(KEY, JSON.stringify(profiles.slice(0, 12)));
}

export function loadProfiles(): SavedProfile[] {
  return read();
}

export function rememberProfile(input: {
  label: string;
  locale: Locale;
  answers: Answers;
  remoteId?: string;
}): SavedProfile {
  const shareCode = encodeShare(input.answers);
  const profiles = read().filter((item) => item.shareCode !== shareCode);
  const saved: SavedProfile = {
    id: crypto.randomUUID(),
    label: input.label.trim().slice(0, 60) || 'Family',
    locale: input.locale,
    answers: input.answers,
    shareCode,
    savedAt: new Date().toISOString(),
    remoteId: input.remoteId,
  };
  write([saved, ...profiles]);
  return saved;
}

export function attachRemoteId(localId: string, remoteId: string): void {
  const profiles = read().map((item) => (item.id === localId ? { ...item, remoteId } : item));
  write(profiles);
}

export function forgetProfile(id: string): SavedProfile[] {
  const profiles = read().filter((item) => item.id !== id);
  write(profiles);
  return profiles;
}
