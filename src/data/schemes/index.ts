import type { Scheme } from '../scheme';
import { healthSchemes } from './health';
import { learnSchemes } from './learn';
import { socialSchemes } from './social';
import { workSchemes } from './work';

export { CATALOG_VERSION } from '../scheme';

export const schemes: Scheme[] = [...healthSchemes, ...socialSchemes, ...learnSchemes, ...workSchemes];

const ids = new Set<string>();
for (const item of schemes) {
  if (ids.has(item.id)) {
    throw new Error(`Duplicate scheme id: ${item.id}`);
  }
  ids.add(item.id);
}

export function schemeById(id: string): Scheme | undefined {
  return schemes.find((item) => item.id === id);
}
