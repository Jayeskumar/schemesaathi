import { emptyFlags, type Answers, type Flags } from './types';

const PREFIX = 'ss1.';

const genders = ['woman', 'man', 'transgender', 'unspecified'] as const;
const occupations = [
  'farmer',
  'agri-labour',
  'student',
  'homemaker',
  'daily-wage',
  'artisan',
  'govt-salaried',
  'private-salaried',
  'unemployed',
  'other',
] as const;
const incomes = ['under-120', '120-250', '250-800', 'above-800', 'unknown'] as const;
const students = ['none', 'school-1-8', 'school-9-12', 'college', 'finished-12-govt'] as const;
const communities = ['sc', 'st', 'obc', 'bc', 'mbc', 'general', 'unknown'] as const;
const disabilities = ['none', '40', 'unknown'] as const;
const rations = ['priority', 'other', 'none', 'unknown'] as const;

function isOneOf<T extends string>(value: unknown, options: readonly T[]): value is T {
  return typeof value === 'string' && (options as readonly string[]).includes(value);
}

function readFlags(value: unknown): Flags | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as Record<string, unknown>;
  const flags = emptyFlags();
  for (const key of Object.keys(flags) as (keyof Flags)[]) {
    if (typeof source[key] !== 'boolean') return null;
    flags[key] = source[key] as boolean;
  }
  return flags;
}

export function encodeShare(answers: Answers): string {
  const bytes = new TextEncoder().encode(JSON.stringify(answers));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const base64 = btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/u, '');
  return `${PREFIX}${base64}`;
}

export function decodeShare(code: string): Answers | null {
  if (!code.startsWith(PREFIX)) return null;
  try {
    const padded = code.slice(PREFIX.length).replaceAll('-', '+').replaceAll('_', '/');
    const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
    const binary = atob(padded + pad);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    if (typeof parsed.districtId !== 'string' || parsed.districtId.length > 40) return null;
    if (typeof parsed.age !== 'number' || !Number.isInteger(parsed.age) || parsed.age < 0 || parsed.age > 120) {
      return null;
    }
    if (!isOneOf(parsed.gender, genders)) return null;
    if (!isOneOf(parsed.occupation, occupations)) return null;
    if (!isOneOf(parsed.incomeBand, incomes)) return null;
    if (!isOneOf(parsed.student, students)) return null;
    if (typeof parsed.govtSchool6to12 !== 'boolean') return null;
    if (!isOneOf(parsed.category, communities)) return null;
    if (!isOneOf(parsed.disability, disabilities)) return null;
    if (!isOneOf(parsed.ration, rations)) return null;
    const flags = readFlags(parsed.flags);
    if (!flags) return null;
    return {
      districtId: parsed.districtId,
      age: parsed.age,
      gender: parsed.gender,
      occupation: parsed.occupation,
      incomeBand: parsed.incomeBand,
      student: parsed.student,
      govtSchool6to12: parsed.govtSchool6to12,
      category: parsed.category,
      disability: parsed.disability,
      ration: parsed.ration,
      flags,
    };
  } catch {
    return null;
  }
}

export function shareUrl(code: string, origin = ''): string {
  return `${origin}${origin.endsWith('/') ? '' : '/'}#s=${encodeURIComponent(code)}`;
}
