import { useEffect, useId, useRef } from 'react';
import { districts, OUTSIDE_TAMIL_NADU } from '../data/districts';
import { pick } from '../data/text';
import type { Locale } from '../data/text';
import { problemsForStep, type Draft, type FieldError } from '../engine/draft';
import type { CommunityChoice, DisabilityChoice, Flags, Gender, IncomeBand, Occupation, RationChoice, StudentStatus } from '../engine/types';
import { copy as ui, fieldError, t } from '../i18n';

const steps = [ui.stepPlace, ui.stepWork, ui.stepStudy, ui.stepHome] as const;

type Props = {
  locale: Locale;
  step: number;
  draft: Draft;
  errors: FieldError[];
  onChange: (draft: Draft) => void;
  onBack: () => void;
  onNext: () => void;
};

function Choice<T extends string>({
  value,
  current,
  label,
  onPick,
}: {
  value: T;
  current: string;
  label: string;
  onPick: (value: T) => void;
}) {
  return (
    <button type="button" className="choice" aria-pressed={current === value} onClick={() => onPick(value)}>
      {label}
    </button>
  );
}

export function Questions({ locale, step, draft, errors, onChange, onBack, onNext }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const errorId = useId();
  const groupId = useId();
  const liveErrors = errors.filter((error) => problemsForStep(draft, step).includes(error));

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  function patch(partial: Partial<Draft>) {
    onChange({ ...draft, ...partial });
  }

  function toggle(key: keyof Flags) {
    patch({ flags: { ...draft.flags, [key]: !draft.flags[key] } });
  }

  return (
    <form
      className="panel"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
    >
      <div className="progress">
        <span>
          {step + 1} / {steps.length}
        </span>
        <span>{t(locale, steps[step] ?? ui.stepPlace)}</span>
      </div>
      <div className="bar" aria-hidden="true">
        <span style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
      <h2 ref={heading} tabIndex={-1}>
        {t(locale, steps[step] ?? ui.stepPlace)}
      </h2>
      {liveErrors.length > 0 && (
        <div id={errorId} className="alert" role="alert">
          {liveErrors.map((error) => (
            <p key={error}>{fieldError(locale, error)}</p>
          ))}
        </div>
      )}

      {step === 0 && (
        <div className="stack">
          <label className="field">
            {t(locale, ui.district)}
            <select
              value={draft.districtId}
              aria-invalid={errors.includes('district')}
              onChange={(event) => patch({ districtId: event.target.value })}
            >
              <option value="">{t(locale, ui.district)}</option>
              {districts.map((district) => (
                <option key={district.id} value={district.id}>
                  {pick(locale, district.name)}
                </option>
              ))}
              <option value={OUTSIDE_TAMIL_NADU}>{t(locale, ui.outside)}</option>
            </select>
          </label>
          <label className="field">
            {t(locale, ui.age)}
            <input
              inputMode="numeric"
              type="text"
              value={draft.age}
              aria-invalid={errors.includes('age')}
              onChange={(event) => patch({ age: event.target.value.replace(/[^\d]/g, '').slice(0, 3) })}
            />
            <span className="hint">{t(locale, ui.ageHint)}</span>
          </label>
          <div role="group" aria-labelledby={`${groupId}-gender`}>
            <p className="field" id={`${groupId}-gender`}>
              {t(locale, ui.gender)}
            </p>
            <div className="choices two">
              {(
                [
                  ['woman', ui.woman],
                  ['man', ui.man],
                  ['transgender', ui.transgender],
                  ['unspecified', ui.unspecified],
                ] as const
              ).map(([value, label]) => (
                <Choice
                  key={value}
                  value={value}
                  current={draft.gender}
                  label={t(locale, label)}
                  onPick={(gender: Gender) => patch({ gender })}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="stack">
          <div role="group" aria-labelledby={`${groupId}-occupation`}>
            <p className="field" id={`${groupId}-occupation`}>
              {t(locale, ui.occupation)}
            </p>
            <div className="choices two">
              {(
                [
                  ['farmer', ui.farmer],
                  ['agri-labour', ui.agri],
                  ['student', ui.studentJob],
                  ['homemaker', ui.homemaker],
                  ['daily-wage', ui.daily],
                  ['artisan', ui.artisan],
                  ['govt-salaried', ui.govt],
                  ['private-salaried', ui.private],
                  ['unemployed', ui.unemployed],
                  ['other', ui.otherWork],
                ] as const
              ).map(([value, label]) => (
                <Choice
                  key={value}
                  value={value}
                  current={draft.occupation}
                  label={t(locale, label)}
                  onPick={(occupation: Occupation) => patch({ occupation })}
                />
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby={`${groupId}-income`}>
            <p className="field" id={`${groupId}-income`}>
              {t(locale, ui.income)}
            </p>
            <p className="hint">{t(locale, ui.incomeHint)}</p>
            <div className="choices">
              {(
                [
                  ['under-120', ui.under120],
                  ['120-250', ui.to250],
                  ['250-800', ui.to800],
                  ['above-800', ui.above800],
                  ['unknown', ui.notSure],
                ] as const
              ).map(([value, label]) => (
                <Choice
                  key={value}
                  value={value}
                  current={draft.incomeBand}
                  label={t(locale, label)}
                  onPick={(incomeBand: IncomeBand) => patch({ incomeBand })}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="stack">
          <div className="choices" role="group" aria-label={t(locale, ui.student)}>
            {(
              [
                ['none', ui.notStudent],
                ['school-1-8', ui.class18],
                ['school-9-12', ui.class912],
                ['college', ui.college],
                ['finished-12-govt', ui.finished],
              ] as const
            ).map(([value, label]) => (
              <Choice
                key={value}
                value={value}
                current={draft.student}
                label={t(locale, label)}
                onPick={(student: StudentStatus) => patch({ student })}
              />
            ))}
          </div>
          <button
            type="button"
            className="check"
            aria-pressed={draft.govtSchool6to12}
            onClick={() => patch({ govtSchool6to12: !draft.govtSchool6to12 })}
          >
            {t(locale, ui.govtSchool)}
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="stack">
          <p className="hint" id={`${groupId}-situations`}>
            {t(locale, ui.situations)}
          </p>
          <div className="checks" role="group" aria-labelledby={`${groupId}-situations`}>
            {(
              [
                ['pregnant', ui.pregnant],
                ['widow', ui.widow],
                ['deserted', ui.deserted],
                ['unmarried', ui.unmarried],
                ['unsupported', ui.unsupported],
                ['girlChild', ui.girl],
                ['ownsCultivableLand', ui.land],
                ['landless', ui.landless],
                ['kutchaOrHomeless', ui.kutcha],
                ['bankAccount', ui.bank],
                ['unorganizedWorker', ui.unorganised],
                ['breadwinnerDied', ui.died],
              ] as const
            ).map(([key, label]) => (
              <button key={key} type="button" className="check" aria-pressed={draft.flags[key]} onClick={() => toggle(key)}>
                {t(locale, label)}
              </button>
            ))}
            {draft.flags.girlChild && (
              <button
                type="button"
                className="check"
                aria-pressed={draft.flags.twoGirlChildren}
                onClick={() => toggle('twoGirlChildren')}
              >
                {t(locale, ui.twoGirls)}
              </button>
            )}
          </div>
          <div role="group" aria-labelledby={`${groupId}-disability`}>
            <p className="field" id={`${groupId}-disability`}>
              {t(locale, ui.disability)}
            </p>
            <div className="choices">
              {(
                [
                  ['none', ui.disNone],
                  ['40', ui.dis40],
                  ['unknown', ui.notSure],
                ] as const
              ).map(([value, label]) => (
                <Choice
                  key={value}
                  value={value}
                  current={draft.disability}
                  label={t(locale, label)}
                  onPick={(disability: DisabilityChoice) => patch({ disability })}
                />
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby={`${groupId}-ration`}>
            <p className="field" id={`${groupId}-ration`}>
              {t(locale, ui.ration)}
            </p>
            <div className="choices">
              {(
                [
                  ['priority', ui.priority],
                  ['other', ui.otherCard],
                  ['none', ui.noCard],
                  ['unknown', ui.notSure],
                ] as const
              ).map(([value, label]) => (
                <Choice
                  key={value}
                  value={value}
                  current={draft.ration}
                  label={t(locale, label)}
                  onPick={(ration: RationChoice) => patch({ ration })}
                />
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby={`${groupId}-community`}>
            <p className="field" id={`${groupId}-community`}>
              {t(locale, ui.community)}
            </p>
            <p className="hint">{t(locale, ui.communityHint)}</p>
            <div className="choices two">
              {(
                [
                  ['unknown', ui.skipCommunity],
                  ['sc', ui.sc],
                  ['st', ui.st],
                  ['obc', ui.obc],
                  ['bc', ui.bc],
                  ['mbc', ui.mbc],
                  ['general', ui.general],
                ] as const
              ).map(([value, label]) => (
                <Choice
                  key={value}
                  value={value}
                  current={draft.category}
                  label={t(locale, label)}
                  onPick={(category: CommunityChoice) => patch({ category })}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="row" style={{ marginTop: '1rem' }}>
        <button className="secondary" type="button" onClick={onBack}>
          {t(locale, ui.back)}
        </button>
        <button className="primary" type="submit">
          {t(locale, step === 3 ? ui.see : ui.next)}
        </button>
      </div>
    </form>
  );
}
