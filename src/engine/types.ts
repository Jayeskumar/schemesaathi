export type Gender = 'woman' | 'man' | 'transgender' | 'unspecified';

export type Occupation =
  | 'farmer'
  | 'agri-labour'
  | 'student'
  | 'homemaker'
  | 'daily-wage'
  | 'artisan'
  | 'govt-salaried'
  | 'private-salaried'
  | 'unemployed'
  | 'other';

export type IncomeBand = 'under-120' | '120-250' | '250-800' | 'above-800' | 'unknown';

export type StudentStatus = 'none' | 'school-1-8' | 'school-9-12' | 'college' | 'finished-12-govt';

export type CommunityChoice = 'sc' | 'st' | 'obc' | 'bc' | 'mbc' | 'general' | 'unknown';

export type DisabilityChoice = 'none' | '40' | 'unknown';

export type RationChoice = 'priority' | 'other' | 'none' | 'unknown';

export type Flags = {
  pregnant: boolean;
  widow: boolean;
  deserted: boolean;
  unmarried: boolean;
  unsupported: boolean;
  girlChild: boolean;
  twoGirlChildren: boolean;
  ownsCultivableLand: boolean;
  landless: boolean;
  kutchaOrHomeless: boolean;
  bankAccount: boolean;
  unorganizedWorker: boolean;
  breadwinnerDied: boolean;
};

export type Answers = {
  districtId: string;
  age: number;
  gender: Gender;
  occupation: Occupation;
  incomeBand: IncomeBand;
  student: StudentStatus;
  govtSchool6to12: boolean;
  category: CommunityChoice;
  disability: DisabilityChoice;
  ration: RationChoice;
  flags: Flags;
};

export const emptyFlags = (): Flags => ({
  pregnant: false,
  widow: false,
  deserted: false,
  unmarried: false,
  unsupported: false,
  girlChild: false,
  twoGirlChildren: false,
  ownsCultivableLand: false,
  landless: false,
  kutchaOrHomeless: false,
  bankAccount: false,
  unorganizedWorker: false,
  breadwinnerDied: false,
});
