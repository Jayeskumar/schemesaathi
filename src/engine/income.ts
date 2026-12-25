import type { IncomeBand } from './types';

export type Fit = 'yes' | 'maybe' | 'no';

/**
 * Bands are annual family income.
 * under-120 is below ₹1.2 lakh.
 * 120-250 runs up to ₹2.5 lakh, so a rule that says "below ₹2.5 lakh" is only a maybe.
 * 250-800 runs up to ₹8 lakh.
 * above-800 is over ₹8 lakh.
 * A ₹3 lakh or ₹3.5 lakh ceiling sits inside 250-800, so that band is only a maybe for both.
 */
export function incomeFit(band: IncomeBand, ceiling: '1.2' | '2.5' | '3' | '3.5' | '8'): Fit {
  if (band === 'unknown') return 'maybe';
  if (ceiling === '1.2') return band === 'under-120' ? 'yes' : 'no';
  if (ceiling === '2.5') {
    if (band === 'under-120') return 'yes';
    if (band === '120-250') return 'maybe';
    return 'no';
  }
  if (ceiling === '3' || ceiling === '3.5') {
    if (band === 'under-120' || band === '120-250') return 'yes';
    if (band === '250-800') return 'maybe';
    return 'no';
  }
  if (band === 'under-120' || band === '120-250') return 'yes';
  if (band === '250-800') return 'maybe';
  return 'no';
}
