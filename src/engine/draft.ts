import {
  emptyFlags,
  type Answers,
  type CommunityChoice,
  type DisabilityChoice,
  type Flags,
  type Gender,
  type IncomeBand,
  type Occupation,
  type RationChoice,
  type StudentStatus,
} from './types';

export type Draft = {
  districtId: string;
  age: string;
  gender: Gender | '';
  occupation: Occupation | '';
  incomeBand: IncomeBand | '';
  student: StudentStatus | '';
  govtSchool6to12: boolean;
  category: CommunityChoice;
  disability: DisabilityChoice | '';
  ration: RationChoice | '';
  flags: Flags;
};

export type FieldError =
  | 'district'
  | 'age'
  | 'gender'
  | 'occupation'
  | 'income'
  | 'student'
  | 'disability'
  | 'ration';

export function emptyDraft(): Draft {
  return {
    districtId: '',
    age: '',
    gender: '',
    occupation: '',
    incomeBand: '',
    student: '',
    govtSchool6to12: false,
    category: 'unknown',
    disability: '',
    ration: '',
    flags: emptyFlags(),
  };
}

export function draftFromAnswers(answers: Answers): Draft {
  return {
    districtId: answers.districtId,
    age: String(answers.age),
    gender: answers.gender,
    occupation: answers.occupation,
    incomeBand: answers.incomeBand,
    student: answers.student,
    govtSchool6to12: answers.govtSchool6to12,
    category: answers.category,
    disability: answers.disability,
    ration: answers.ration,
    flags: { ...answers.flags },
  };
}

export function problemsForStep(draft: Draft, step: number): FieldError[] {
  const problems: FieldError[] = [];
  if (step === 0) {
    if (!draft.districtId) problems.push('district');
    if (!/^\d{1,3}$/u.test(draft.age.trim()) || Number(draft.age) > 120) problems.push('age');
    if (!draft.gender) problems.push('gender');
  }
  if (step === 1) {
    if (!draft.occupation) problems.push('occupation');
    if (!draft.incomeBand) problems.push('income');
  }
  if (step === 2 && !draft.student) problems.push('student');
  if (step === 3) {
    if (!draft.disability) problems.push('disability');
    if (!draft.ration) problems.push('ration');
  }
  return problems;
}

export function toAnswers(draft: Draft): Answers | null {
  for (let step = 0; step <= 3; step += 1) {
    if (problemsForStep(draft, step).length > 0) return null;
  }
  return {
    districtId: draft.districtId,
    age: Number(draft.age),
    gender: draft.gender as Gender,
    occupation: draft.occupation as Occupation,
    incomeBand: draft.incomeBand as IncomeBand,
    student: draft.student as StudentStatus,
    govtSchool6to12: draft.govtSchool6to12,
    category: draft.category,
    disability: draft.disability as DisabilityChoice,
    ration: draft.ration as RationChoice,
    flags: { ...draft.flags, twoGirlChildren: draft.flags.girlChild ? draft.flags.twoGirlChildren : false },
  };
}
