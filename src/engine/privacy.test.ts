import { describe, expect, it } from 'vitest';
import { selvi, selviDaughter } from '../data/samples';
import { draftFromAnswers, problemsForStep, toAnswers } from './draft';
import { matchIds, matchSchemes } from './match';
import { draftNeedingAnswers, redactForCloud, sensitivePresent, SENSITIVE_KEYS } from './privacy';
import { decodeShare, encodeShare } from './shareCode';

describe('the account copy of a profile', () => {
  it('leaves out community, disability, pregnancy and marital answers unless asked to keep them', () => {
    const { answers, leftOut } = redactForCloud({ ...selviDaughter, disability: '40', flags: { ...selviDaughter.flags, pregnant: true } }, false);
    expect(leftOut).toEqual([...SENSITIVE_KEYS]);
    expect(answers.category).toBe('unknown');
    expect(answers.disability).toBe('unknown');
    expect(answers.flags.pregnant).toBe(false);
    expect(answers.flags.widow).toBe(false);
    expect(sensitivePresent(answers)).toEqual([]);
    // Everything else stays, so the rest of the match is unchanged.
    expect(answers.districtId).toBe(selviDaughter.districtId);
    expect(answers.student).toBe(selviDaughter.student);
    expect(answers.govtSchool6to12).toBe(true);
  });

  it('lists all four keys even when some were blank, so the list itself reveals nothing', () => {
    const plain = { ...selvi, flags: { ...selvi.flags, widow: false, unsupported: false } };
    expect(sensitivePresent(plain)).toEqual([]);
    expect(redactForCloud(plain, false).leftOut).toEqual([...SENSITIVE_KEYS]);
  });

  it('keeps everything, unchanged, when the person ticks the box', () => {
    const kept = redactForCloud(selvi, true);
    expect(kept.leftOut).toEqual([]);
    expect(kept.answers).toEqual(selvi);
  });

  it('round-trips through the share code the table stores', () => {
    const { answers } = redactForCloud(selvi, false);
    expect(decodeShare(encodeShare(answers))).toEqual(answers);
  });
});

describe('opening an account copy on another phone', () => {
  it('asks the left-out questions again instead of quietly showing fewer schemes', () => {
    const { answers, leftOut } = redactForCloud(selvi, false);
    // Without the widow answer the widow pension would silently vanish.
    expect(matchIds(matchSchemes(answers))).not.toContain('widow-pension');

    const draft = draftNeedingAnswers(draftFromAnswers(answers), leftOut);
    expect(problemsForStep(draft, 3)).toContain('disability');
    expect(toAnswers(draft)).toBeNull();

    const answered = toAnswers({ ...draft, disability: 'none', flags: { ...draft.flags, widow: true } });
    expect(answered).not.toBeNull();
    expect(matchIds(matchSchemes(answered!), 'likely')).toEqual(matchIds(matchSchemes(selvi), 'likely'));
  });

  it('changes nothing when nothing was left out', () => {
    const draft = draftFromAnswers(selvi);
    expect(draftNeedingAnswers(draft, [])).toEqual(draft);
  });
});
