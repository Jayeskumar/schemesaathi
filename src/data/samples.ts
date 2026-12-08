import { emptyFlags, type Answers } from '../engine/types';

export const selvi: Answers = {
  districtId: 'virudhunagar',
  age: 34,
  gender: 'woman',
  occupation: 'agri-labour',
  incomeBand: 'under-120',
  student: 'none',
  govtSchool6to12: false,
  category: 'unknown',
  disability: 'none',
  ration: 'priority',
  flags: {
    ...emptyFlags(),
    widow: true,
    unsupported: true,
    girlChild: true,
    landless: true,
    bankAccount: true,
    unorganizedWorker: true,
  },
};

export const selviDaughter: Answers = {
  districtId: 'virudhunagar',
  age: 17,
  gender: 'woman',
  occupation: 'student',
  incomeBand: 'under-120',
  student: 'school-9-12',
  govtSchool6to12: true,
  category: 'sc',
  disability: 'none',
  ration: 'priority',
  flags: emptyFlags(),
};

export const selviDaughterInCollege: Answers = {
  ...selviDaughter,
  age: 18,
  student: 'college',
};
