import { describe, expect, it } from 'vitest';
import { schemes } from '../data/schemes';
import { aiRephraseEnabled, explainForScreen, simpleWords } from './simpleExplain';

describe('simple words', () => {
  it('returns the authored sentence and leaves the cloud rephrase off', () => {
    expect(aiRephraseEnabled()).toBe(false);
    for (const scheme of schemes) {
      const explained = explainForScreen(scheme, 'ta');
      expect(explained.mode).toBe('authored');
      expect(explained.text).toBe(simpleWords(scheme, 'ta'));
    }
  });
});
