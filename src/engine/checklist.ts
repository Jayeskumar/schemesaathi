import type { DocRef } from '../data/docs';
import type { Match } from './match';

export type ChecklistItem = DocRef & {
  schemeNames: { en: string; ta: string }[];
};

export function buildChecklist(matches: Match[]): ChecklistItem[] {
  const items = new Map<string, ChecklistItem>();
  for (const match of matches) {
    for (const document of match.scheme.documents) {
      const existing = items.get(document.id);
      const name = match.scheme.name;
      if (existing) {
        existing.schemeNames.push(name);
      } else {
        items.set(document.id, {
          ...document,
          schemeNames: [name],
        });
      }
    }
  }
  return [...items.values()];
}
