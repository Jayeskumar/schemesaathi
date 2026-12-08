export type Locale = 'ta' | 'en';

export type Localized = Record<Locale, string>;

export function tx(en: string, ta: string): Localized {
  return { en, ta };
}

export function pick(locale: Locale, text: Localized): string {
  return text[locale];
}
