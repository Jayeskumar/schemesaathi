import type { Draft } from './draft';
import type { Answers } from './types';

/**
 * Answers that India's DPDP Act 2023 and ordinary decency treat as sensitive:
 * community (caste), disability, pregnancy and marital status. They stay on
 * the phone unless the person chooses to keep them in their account too.
 */
export const SENSITIVE_KEYS = ['community', 'disability', 'pregnancy', 'marital'] as const;
export type SensitiveKey = (typeof SENSITIVE_KEYS)[number];

export function isSensitiveKey(value: unknown): value is SensitiveKey {
  return typeof value === 'string' && (SENSITIVE_KEYS as readonly string[]).includes(value);
}

/** Which sensitive answers carry information (a skipped or "no" answer has nothing to hide). */
export function sensitivePresent(answers: Answers): SensitiveKey[] {
  const present: SensitiveKey[] = [];
  if (answers.category !== 'unknown') present.push('community');
  if (answers.disability !== 'none' && answers.disability !== 'unknown') present.push('disability');
  if (answers.flags.pregnant) present.push('pregnancy');
  if (answers.flags.widow || answers.flags.deserted || answers.flags.unmarried) present.push('marital');
  return present;
}

/**
 * The copy that goes to the account. Each left-out answer is set to its
 * neutral value, and `leftOut` lists them all, so the other phone asks again
 * instead of silently showing fewer schemes.
 */
export function redactForCloud(answers: Answers, keepSensitive: boolean): { answers: Answers; leftOut: SensitiveKey[] } {
  if (keepSensitive) return { answers, leftOut: [] };
  return {
    answers: {
      ...answers,
      category: 'unknown',
      disability: 'unknown',
      flags: { ...answers.flags, pregnant: false, widow: false, deserted: false, unmarried: false },
    },
    leftOut: [...SENSITIVE_KEYS],
  };
}

/**
 * A draft opened from an account copy, with every left-out answer blank again:
 * community back to "skip", disability unanswered (the form asks for it), and
 * the pregnancy and marital ticks cleared for the person to set.
 */
export function draftNeedingAnswers(draft: Draft, leftOut: readonly SensitiveKey[]): Draft {
  const next: Draft = { ...draft, flags: { ...draft.flags } };
  if (leftOut.includes('community')) next.category = 'unknown';
  if (leftOut.includes('disability')) next.disability = '';
  if (leftOut.includes('pregnancy')) next.flags.pregnant = false;
  if (leftOut.includes('marital')) {
    next.flags.widow = false;
    next.flags.deserted = false;
    next.flags.unmarried = false;
  }
  return next;
}
