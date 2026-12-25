import { describe, expect, it } from 'vitest';
import { schemes } from '../data/schemes';
import { selvi, selviDaughter, selviDaughterInCollege } from '../data/samples';
import { buildChecklist } from './checklist';
import { incomeFit } from './income';
import { matchIds, matchSchemes } from './match';
import { decodeShare, encodeShare } from './shareCode';
import { emptyFlags, type Answers } from './types';

function withAnswers(partial: Partial<Omit<Answers, 'flags'>> & { flags?: Partial<Answers['flags']> }): Answers {
  return {
    ...selvi,
    ...partial,
    flags: { ...emptyFlags(), ...partial.flags },
  };
}

describe('catalog', () => {
  it('has at least 25 cited schemes with official https sources', () => {
    expect(schemes.length).toBeGreaterThanOrEqual(25);
    const ids = new Set(schemes.map((scheme) => scheme.id));
    expect(ids.size).toBe(schemes.length);
    for (const scheme of schemes) {
      expect(scheme.sourceUrl.startsWith('https://')).toBe(true);
      expect(scheme.applyUrl.startsWith('https://')).toBe(true);
      expect(scheme.benefits.length).toBeGreaterThan(0);
      expect(scheme.plain.ta.length).toBeGreaterThan(20);
      expect(scheme.plain.en.length).toBeGreaterThan(20);
      expect(scheme.name.ta.length).toBeGreaterThan(0);
      if (scheme.certainty === 'partial') {
        expect(scheme.uncertainty?.ta.length).toBeGreaterThan(10);
        expect(scheme.uncertainty?.en.length).toBeGreaterThan(10);
      }
    }
  });
});

describe('income bands', () => {
  it('treats the top of a band as uncertain when the rule says below that amount', () => {
    expect(incomeFit('under-120', '1.2')).toBe('yes');
    expect(incomeFit('120-250', '1.2')).toBe('no');
    expect(incomeFit('120-250', '2.5')).toBe('maybe');
    expect(incomeFit('unknown', '8')).toBe('maybe');
    expect(incomeFit('above-800', '8')).toBe('no');
  });
});

describe('Selvi, a widowed agricultural labourer in Virudhunagar', () => {
  const report = matchSchemes(selvi);
  const likely = matchIds(report, 'likely');
  const all = matchIds(report);

  it('shows the widow pension, the health card, farm-worker cover, and rural work', () => {
    expect(likely).toContain('widow-pension');
    expect(likely).toContain('cmchis');
    expect(likely).toContain('cmupt');
    expect(likely).toContain('mgnrega');
  });

  it('does not promise PM-KISAN without land, or a second pension, or Magalir Urimai on top of a pension', () => {
    expect(all).not.toContain('pm-kisan');
    expect(all).not.toContain('oap');
    expect(all).not.toContain('kmut');
    expect(report.notes.some((note) => note.en.includes('Magalir Urimai'))).toBe(true);
  });

  it('does not claim every pension family is shut out of Magalir Urimai', () => {
    const note = report.notes.find((item) => item.en.includes('Magalir Urimai'));
    expect(note?.en).toContain('another woman who is not the pensioner can still apply');
    expect(note?.en).not.toContain('Families who already receive a social security pension are excluded');
    const kmut = schemes.find((item) => item.id === 'kmut');
    expect(kmut?.plain.en).toContain('not the pensioner');
  });

  it('keeps the girl-child deposit as something to check, not as cash in hand', () => {
    expect(all).toContain('girl-child-protection');
    expect(likely).not.toContain('girl-child-protection');
  });
});

describe('her daughter', () => {
  it('checks class 9 to 12 scholarships and does not start Pudhumai Penn before college', () => {
    const report = matchSchemes(selviDaughter);
    const all = matchIds(report);
    expect(all).toContain('nmms');
    expect(all).toContain('pre-matric-sc');
    expect(all).not.toContain('pm-poshan');
    expect(all).not.toContain('pudhumai-penn');
    expect(report.notes.some((note) => note.en.includes('Pudhumai Penn'))).toBe(true);
  });

  it('uses the ₹3.5 lakh NMMSS income limit: a maybe up to ₹8 lakh, out above it', () => {
    expect(matchIds(matchSchemes({ ...selviDaughter, incomeBand: '120-250' }))).toContain('nmms');
    expect(matchIds(matchSchemes({ ...selviDaughter, incomeBand: '250-800' }))).toContain('nmms');
    expect(matchIds(matchSchemes({ ...selviDaughter, incomeBand: 'above-800' }))).not.toContain('nmms');
  });

  it('matches Pudhumai Penn once she is in college, including with other scholarships', () => {
    const all = matchIds(matchSchemes(selviDaughterInCollege));
    expect(all).toContain('pudhumai-penn');
    expect(all).toContain('post-matric-sc');
  });

  it('keeps ST and OBC pre-matric scholarships to classes 9 and 10, as the guidelines say', () => {
    for (const category of ['st', 'obc'] as const) {
      const id = `pre-matric-${category}`;
      expect(matchIds(matchSchemes({ ...selviDaughter, category }))).toContain(id);
      expect(matchIds(matchSchemes({ ...selviDaughter, category, student: 'school-1-8', age: 12 }))).not.toContain(id);
    }
  });

  it('offers the disability scholarship from class 9 onwards, not in classes 1 to 8', () => {
    const disabled = { ...selviDaughter, disability: '40' as const };
    expect(matchIds(matchSchemes(disabled))).toContain('disability-scholarship');
    expect(matchIds(matchSchemes({ ...disabled, student: 'college', age: 19 }))).toContain('disability-scholarship');
    expect(matchIds(matchSchemes({ ...disabled, student: 'school-1-8', age: 12 }))).not.toContain('disability-scholarship');
  });

  it('describes the renamed breakfast scheme with classes 6 to 8 added in 2026-27', () => {
    const report = matchSchemes({ ...selviDaughter, student: 'school-1-8', age: 12 });
    const breakfast = report.matches.find((item) => item.scheme.id === 'breakfast');
    expect(breakfast).toBeDefined();
    expect(breakfast!.scheme.name.en).toContain('Perunthalaivar Kamarajar');
    expect(breakfast!.caveats.map((line) => line.en).join(' ')).toContain('classes 6 to 8');
    expect(breakfast!.scheme.caution?.en).not.toContain('Classes 6 to 8 get the mid-day meal');
  });

  it('does not check caste scholarships when community is skipped', () => {
    const report = matchSchemes({ ...selviDaughter, category: 'unknown' });
    expect(matchIds(report)).not.toContain('post-matric-sc');
    expect(matchIds(report)).not.toContain('pre-matric-sc');
    expect(report.notes.some((note) => note.en.includes('Community was skipped'))).toBe(true);
  });
});

describe('edges', () => {
  it('hides Tamil Nadu schemes outside the state and still shows PM-KISAN for a landholder', () => {
    const report = matchSchemes(
      withAnswers({
        districtId: 'outside',
        occupation: 'farmer',
        flags: { ownsCultivableLand: true },
        gender: 'man',
        age: 45,
      }),
    );
    const all = matchIds(report);
    expect(all).toContain('pm-kisan');
    expect(all).not.toContain('cmchis');
    expect(all).not.toContain('kmut');
    expect(all).not.toContain('mgnrega');
  });

  it('describes rural work as the 125-day VB-G RAM G guarantee, not the old 100 days', () => {
    const match = matchSchemes(selvi).matches.find((item) => item.scheme.id === 'mgnrega');
    expect(match?.level).toBe('likely');
    const card = match!.scheme;
    expect(card.headline.en).toContain('125 days');
    expect(card.applyUrl).toBe('https://vbgramg.dord.gov.in/');
    const text = [card.headline, card.summary, card.plain, ...card.benefits, ...match!.caveats]
      .map((line) => `${line.en} ${line.ta}`)
      .join(' ');
    expect(text).toContain('125');
    expect(text).not.toMatch(/100 days a year|100 நாள் வரை/);
  });

  it('offers e-Shram registration from 16 with no upper age limit', () => {
    expect(matchIds(matchSchemes(withAnswers({ age: 65 })))).toContain('eshram');
    expect(matchIds(matchSchemes(withAnswers({ age: 15 })))).not.toContain('eshram');
  });

  it('does not offer MGNREGA inside Chennai', () => {
    const all = matchIds(matchSchemes(withAnswers({ districtId: 'chennai', gender: 'man', flags: { widow: false } })));
    expect(all).not.toContain('mgnrega');
  });

  it('offers the 70-plus health cover above the CMCHIS income line', () => {
    const all = matchIds(
      matchSchemes(
        withAnswers({
          age: 74,
          incomeBand: 'above-800',
          gender: 'man',
          occupation: 'unemployed',
          flags: { unsupported: true, widow: false },
        }),
      ),
    );
    expect(all).toContain('pmjay-70');
    expect(all).not.toContain('cmchis');
    expect(all).toContain('oap');
  });

  it('states the 2026-27 maternity figures: JSY ₹700/₹600 on top, MRMBS ₹8,000 for a third child', () => {
    const report = matchSchemes(
      withAnswers({ age: 26, gender: 'woman', occupation: 'homemaker', flags: { pregnant: true, widow: false } }),
    );
    const byId = (id: string) => report.matches.find((item) => item.scheme.id === id);
    const jsy = byId('jsy');
    const mrmbs = byId('mrmbs');
    expect(jsy).toBeDefined();
    expect(mrmbs?.level).toBe('likely');
    const jsyText = [jsy!.scheme.plain.en, ...jsy!.caveats.map((line) => line.en)].join(' ');
    expect(jsyText).toContain('₹700');
    expect(jsyText).toContain('₹600');
    expect(jsyText).not.toContain('No rupee figure');
    expect(mrmbs!.caveats.map((line) => line.en).join(' ')).toContain('₹8,000');
    expect(mrmbs!.scheme.certainty).toBe('cited');
  });

  it('says the Ujjwala connection includes the free first refill and stove', () => {
    const ujjwala = matchSchemes(selvi).matches.find((item) => item.scheme.id === 'ujjwala');
    expect(ujjwala).toBeDefined();
    const text = [ujjwala!.scheme.plain.en, ...ujjwala!.scheme.benefits.map((line) => line.en), ...ujjwala!.caveats.map((line) => line.en)].join(' ');
    expect(text).toContain('free first refill');
    expect(text).not.toContain('A refill is not promised free');
  });

  it('shows Magalir Urimai for a woman who is not on a pension', () => {
    const likely = matchIds(
      matchSchemes(
        withAnswers({
          age: 30,
          gender: 'woman',
          occupation: 'homemaker',
          flags: { widow: false, unsupported: false },
        }),
      ),
      'likely',
    );
    expect(likely).toContain('kmut');
  });
});

describe('share code and checklist', () => {
  it('round-trips Tamil-relevant answers and rejects tampering', () => {
    const code = encodeShare(selvi);
    expect(decodeShare(code)).toEqual(selvi);
    expect(decodeShare('ss1.not-json')).toBeNull();
    expect(decodeShare('nope')).toBeNull();
  });

  it('lists Aadhaar once even when many schemes ask for it', () => {
    const checklist = buildChecklist(matchSchemes(selvi).matches);
    const aadhaar = checklist.filter((item) => item.id === 'aadhaar');
    expect(aadhaar).toHaveLength(1);
    expect(aadhaar[0]?.schemeNames.length).toBeGreaterThan(1);
  });
});
