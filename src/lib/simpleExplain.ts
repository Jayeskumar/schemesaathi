import type { Scheme } from '../data/scheme';
import type { Locale } from '../data/text';

/**
 * Simple-language text is written by hand from the cited page.
 * The optional cloud rephrase stays off. Turning the env flag on does not
 * call a model: there is no Bedrock route in this app.
 */
export function simpleWords(scheme: Scheme, locale: Locale): string {
  const text = scheme.plain[locale]?.trim();
  if (!text) {
    throw new Error(`Missing simple words for ${scheme.id} (${locale})`);
  }
  return text;
}

export function aiRephraseEnabled(): boolean {
  return import.meta.env?.VITE_SIMPLE_TAMIL_AI === 'on';
}

export function explainForScreen(scheme: Scheme, locale: Locale): { text: string; mode: 'authored' | 'authored-fallback' } {
  if (aiRephraseEnabled()) {
    return { text: simpleWords(scheme, locale), mode: 'authored-fallback' };
  }
  return { text: simpleWords(scheme, locale), mode: 'authored' };
}
