import type { DocRef } from './docs';
import type { Localized } from './text';

export type Category =
  | 'health'
  | 'pension'
  | 'women'
  | 'nutrition'
  | 'education'
  | 'farmer'
  | 'housing'
  | 'livelihood';

export type BenefitKind =
  | 'cash'
  | 'insurance'
  | 'service'
  | 'savings'
  | 'wage'
  | 'scholarship'
  | 'housing';

export type Certainty = 'cited' | 'partial';

export type Scheme = {
  id: string;
  name: Localized;
  category: Category;
  benefitKind: BenefitKind;
  government: 'central' | 'tamil-nadu';
  headline: Localized;
  summary: Localized;
  plain: Localized;
  benefits: Localized[];
  documents: DocRef[];
  applyUrl: string;
  whereToGo: Localized;
  sourceUrl: string;
  sourceLabel: Localized;
  reviewedOn: '2026-12-08';
  certainty: Certainty;
  uncertainty?: Localized;
  caution?: Localized;
};

export const CATALOG_VERSION = 1;
export const REVIEWED_ON = '2026-12-08' as const;

type SchemeInput = Omit<Scheme, 'reviewedOn'>;

export function scheme(input: SchemeInput): Scheme {
  return { ...input, reviewedOn: REVIEWED_ON };
}
