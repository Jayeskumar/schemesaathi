import { districtById, OUTSIDE_TAMIL_NADU } from '../data/districts';
import { schemeById } from '../data/schemes';
import type { Scheme } from '../data/scheme';
import { tx, type Localized } from '../data/text';
import { incomeFit, type Fit } from './income';
import type { Answers, CommunityChoice, Gender, Occupation, StudentStatus } from './types';

export type MatchLevel = 'likely' | 'possible';

export type Match = {
  scheme: Scheme;
  level: MatchLevel;
  reasons: Localized[];
  caveats: Localized[];
};

export type MatchReport = {
  matches: Match[];
  notes: Localized[];
};

const CATEGORY_ORDER = [
  'health',
  'pension',
  'women',
  'nutrition',
  'education',
  'farmer',
  'housing',
  'livelihood',
];

type Raw = Omit<Match, 'scheme'> & { id: string };

function inTamilNadu(answers: Answers): boolean {
  return answers.districtId !== OUTSIDE_TAMIL_NADU && Boolean(districtById(answers.districtId));
}

function rural(answers: Answers): boolean {
  return districtById(answers.districtId)?.rural === true;
}

function womanish(gender: Gender): boolean {
  return gender === 'woman' || gender === 'transgender' || gender === 'unspecified';
}

function obcLike(category: CommunityChoice): boolean {
  return category === 'obc' || category === 'bc' || category === 'mbc';
}

function levelOf(fit: Fit): MatchLevel | null {
  if (fit === 'no') return null;
  return fit === 'yes' ? 'likely' : 'possible';
}

function add(bag: Raw[], id: string, level: MatchLevel, reasons: Localized[], caveats: Localized[] = []): void {
  bag.push({ id, level, reasons, caveats });
}

const onePension = tx(
  'The taluk office pays one social security pension. Do not add the amounts on two pension cards.',
  'வட்டாட்சியர் அலுவலகம் ஒரு சமூகப் பாதுகாப்பு ஓய்வூதியத்தையே தரும். இரண்டு ஓய்வூதிய அட்டைகளின் தொகையைக் கூட்ட வேண்டாம்.',
);

function pension(answers: Answers, bag: Raw[], notes: Localized[]): void {
  const { age, gender, occupation, disability, flags, incomeBand } = answers;
  const certified = disability === '40';
  const unsure = disability === 'unknown';

  if ((certified || unsure) && age >= 18 && occupation !== 'govt-salaried') {
    const fit = incomeFit(incomeBand, '3');
    const level = certified ? levelOf(fit) : 'possible';
    if (level) {
      add(
        bag,
        'disability-pension',
        level,
        [
          tx(
            `Age ${age}, and disability was answered as ${certified ? '40% or more' : 'not sure'}.`,
            `வயது ${age}. மாற்றுத்திறன் பதில்: ${certified ? '40% அல்லது அதற்கு மேல்' : 'உறுதியில்லை'}.`,
          ),
        ],
        [
          tx(
            'The 2026-27 policy note asks for a disability of 40% or more. If you work, yearly income should not exceed ₹3 lakh. Unemployed people are included.',
            '2026-27 கொள்கைக் குறிப்பு 40% அல்லது அதற்கு மேல் மாற்றுத்திறன் கேட்கிறது. நீங்கள் வேலை செய்தால் ஆண்டு வருமானம் ₹3 இலட்சத்தைத் தாண்டக்கூடாது. வேலையில்லாதவர்கள் அடங்குவர்.',
          ),
          ...(flags.widow ? [onePension] : []),
        ],
      );
      if (certified && level === 'likely') {
        notes.push(
          tx(
            'A disability pension is shown instead of a second pension. The published disability amount is ₹1,500 a month, higher than the ₹1,200 pensions.',
            'இரண்டாவது ஓய்வூதியத்துக்குப் பதிலாக மாற்றுத்திறன் ஓய்வூதியம் காட்டப்படுகிறது. வெளியிடப்பட்ட மாற்றுத்திறன் தொகை மாதம் ₹1,500. அது ₹1,200 ஓய்வூதியங்களை விட அதிகம்.',
          ),
        );
        return;
      }
    }
  }

  if (flags.widow && age >= 18 && womanish(gender)) {
    add(
      bag,
      'widow-pension',
      flags.unsupported ? 'likely' : 'possible',
      [
        tx(
          'You said this person is a widow.',
          'இந்த நபர் விதவை என்று சொன்னீர்கள்.',
        ),
      ],
      [
        tx(
          'The state rule starts at 18. Fixed assets should not exceed ₹1 lakh. The central widow pension, which starts at 40, is a share of this same payment when the name is on that list.',
          'மாநில விதி 18ல் தொடங்குகிறது. நிலையான சொத்து ₹1 இலட்சத்தைத் தாண்டக்கூடாது. 40ல் தொடங்கும் மத்திய விதவை ஓய்வூதியம், பெயர் அந்தப் பட்டியலில் இருந்தால், இந்த ஒரே தொகையின் ஒரு பங்கு.',
        ),
      ],
    );
    return;
  }

  if (flags.deserted && age >= 30 && gender !== 'man') {
    add(
      bag,
      'deserted-pension',
      flags.unsupported ? 'likely' : 'possible',
      [tx('You said this person was deserted or separated.', 'கைவிடப்பட்டார் அல்லது பிரிந்துள்ளார் என்று சொன்னீர்கள்.')],
      [
        tx(
          'The rule asks for five years of desertion, or a court separation, and assets within ₹1 lakh.',
          'விதி ஐந்து ஆண்டு கைவிடப்படல், அல்லது நீதிமன்றப் பிரிவினை, மற்றும் ₹1 இலட்சத்துக்குள் சொத்து ஆகியவற்றைக் கேட்கிறது.',
        ),
      ],
    );
    return;
  }

  if (flags.unmarried && age >= 50 && gender !== 'man') {
    add(
      bag,
      'unmarried-pension',
      flags.unsupported ? 'likely' : 'possible',
      [tx('Age 50 or above, and never married.', 'வயது 50 அல்லது அதற்கு மேல். திருமணம் ஆகவில்லை.')],
      [tx('The person needs to be destitute, with assets within ₹1 lakh.', 'நபர் ஆதரவற்றவராக இருக்க வேண்டும். சொத்து ₹1 இலட்சத்துக்குள்.')],
    );
    return;
  }

  if (age >= 60 && !(answers.occupation === 'farmer' || answers.occupation === 'agri-labour')) {
    add(
      bag,
      'oap',
      flags.unsupported ? 'likely' : 'possible',
      [tx(`Age ${age} is within the old-age pension.`, `வயது ${age} முதியோர் ஓய்வூதியத்துக்குள் வருகிறது.`)],
      [
        tx(
          'Destitute means no one in the family can support you. A farmer or farm worker of this age is shown under the farmers’ security scheme instead, at the same ₹1,200.',
          'ஆதரவற்றவர் என்றால் குடும்பத்தில் யாரும் உங்களை ஆதரிக்க முடியாது. இந்த வயது விவசாயி அல்லது விவசாயத் தொழிலாளி அதே ₹1,200க்கு உழவர் பாதுகாப்புத் திட்டத்தின் கீழ் காட்டப்படுகிறார்.',
        ),
      ],
    );
  }
}

function scholarship(
  bag: Raw[],
  id: string,
  answers: Answers,
  when: StudentStatus[],
  community: 'sc' | 'st' | 'obc',
): void {
  if (!when.includes(answers.student)) return;
  const matchesCommunity =
    (community === 'sc' && answers.category === 'sc') ||
    (community === 'st' && answers.category === 'st') ||
    (community === 'obc' && obcLike(answers.category));
  if (!matchesCommunity) return;
  const fit = incomeFit(answers.incomeBand, '2.5');
  const level = levelOf(fit);
  if (!level) return;
    add(
      bag,
      id,
      'possible',
    [
      tx(
        'Community and studies fit this scholarship well enough to check the portal.',
        'சமூகமும் படிப்பும் இந்த உதவித்தொகையை இணையதளத்தில் பார்க்கும் அளவுக்குப் பொருந்துகின்றன.',
      ),
    ],
    [
      tx(
        'The income ceiling and the maintenance table are on scholarships.gov.in for this year. A Tamil Nadu BC or MBC certificate is not always the central OBC list.',
        'இந்த ஆண்டு வருமான உச்சவரம்பு மற்றும் பராமரிப்பு அட்டவணை scholarships.gov.in இல் உள்ளது. தமிழ்நாட்டு பி.சி. அல்லது மிகவும் பிற்படுத்தப்பட்ட சான்று எப்போதும் மத்திய ஓ.பி.சி. பட்டியல் அல்ல.',
      ),
    ],
  );
}

function higherEducation(answers: Answers, bag: Raw[], notes: Localized[]): void {
  const ready = answers.govtSchool6to12 && (answers.student === 'college' || answers.student === 'finished-12-govt');
  const inSchool = answers.govtSchool6to12 && (answers.student === 'school-9-12' || answers.student === 'school-1-8');
  if (answers.gender !== 'man' && ready) {
    add(
      bag,
      'pudhumai-penn',
      answers.student === 'college' && answers.gender === 'woman' ? 'likely' : 'possible',
      [
        tx(
          'Classes 6 to 12 in a government school, and higher education is underway or just finished.',
          '6 முதல் 12 வரை அரசுப் பள்ளி. உயர்கல்வி நடந்து கொண்டிருக்கிறது அல்லது இப்போது முடிந்தது.',
        ),
      ],
      [
        tx(
          'The course has to be the first recognised one. Distance education is excluded. The college must forward the form.',
          'பாடம் முதல் அங்கீகரிக்கப்பட்டதாக இருக்க வேண்டும். தொலைதூரக் கல்வி விலக்கு. படிவத்தைக் கல்லூரி அனுப்ப வேண்டும்.',
        ),
      ],
    );
  }
  if (answers.gender !== 'woman' && ready) {
    add(
      bag,
      'tamizh-pudhalvan',
      answers.student === 'college' && answers.gender === 'man' ? 'likely' : 'possible',
      [
        tx(
          'Classes 6 to 12 in a government school, and higher education is underway or just finished.',
          '6 முதல் 12 வரை அரசுப் பள்ளி. உயர்கல்வி நடந்து கொண்டிருக்கிறது அல்லது இப்போது முடிந்தது.',
        ),
      ],
      [
        tx(
          'Confirm with the college that this year’s Tamizh Pudhalvan applications are open.',
          'இந்த ஆண்டு தமிழ் புதல்வன் விண்ணப்பம் திறந்திருக்கிறதா என்று கல்லூரியில் உறுதி செய்யுங்கள்.',
        ),
      ],
    );
  }
  if (inSchool && womanish(answers.gender)) {
    notes.push(
      tx(
        'Pudhumai Penn starts after admission to a recognised college, diploma, or ITI. Run this again when the admission order is in hand.',
        'புதுமைப் பெண், அங்கீகரிக்கப்பட்ட கல்லூரி, பட்டயம், அல்லது தொழில் பயிற்சியில் சேர்ந்த பின் தொடங்கும். சேர்க்கை ஆணை கையில் வந்ததும் இதை மீண்டும் இயக்குங்கள்.',
      ),
    );
  }
  if (inSchool && answers.gender !== 'woman') {
    notes.push(
      tx(
        'Tamizh Pudhalvan starts after admission to a recognised higher-education course.',
        'தமிழ் புதல்வன், அங்கீகரிக்கப்பட்ட உயர்கல்விப் பாடத்தில் சேர்ந்த பின் தொடங்கும்.',
      ),
    );
  }
}

export function matchSchemes(answers: Answers): MatchReport {
  const bag: Raw[] = [];
  const notes: Localized[] = [];
  const tn = inTamilNadu(answers);
  const { age, flags, occupation, incomeBand, gender, student } = answers;

  if (!tn) {
    notes.push(
      tx(
        'Tamil Nadu schemes are hidden because the district is outside the state. Central schemes are still listed.',
        'மாவட்டம் மாநிலத்துக்கு வெளியே இருப்பதால் தமிழ்நாட்டுத் திட்டங்கள் மறைக்கப்பட்டுள்ளன. மத்தியத் திட்டங்கள் இன்னும் உள்ளன.',
      ),
    );
  }

  if (tn) {
    const healthFit = incomeFit(incomeBand, '1.2');
    const disabled = answers.disability === '40';
    if (healthFit === 'yes' || disabled || healthFit === 'maybe') {
      add(
        bag,
        'cmchis',
        healthFit === 'yes' ? 'likely' : 'possible',
        [
          tx(
            'The household is in Tamil Nadu, and the income or disability answer fits the health-card rules closely enough to ask.',
            'குடும்பம் தமிழ்நாட்டில் உள்ளது. வருமானம் அல்லது மாற்றுத்திறன் பதில் மருத்துவ அட்டையைக் கேட்கும் அளவுக்குப் பொருந்துகிறது.',
          ),
        ],
        [
          tx(
            'The published income line is below ₹1.2 lakh a year. A government order has also covered some differently abled families without that ceiling. The enrolment desk confirms it.',
            'வெளியிடப்பட்ட வருமான வரி ஆண்டுக்கு ₹1.2 இலட்சத்துக்குக் கீழ். ஒரு அரசாணை சில மாற்றுத்திறனாளிக் குடும்பங்களை அந்த உச்சவரம்பு இல்லாமல் சேர்த்துள்ளது. பதிவு மேசை உறுதி செய்யும்.',
          ),
        ],
      );
    }
  }

  if (age >= 70) {
    add(
      bag,
      'pmjay-70',
      'likely',
      [tx('Age 70 or above.', 'வயது 70 அல்லது அதற்கு மேல்.')],
      [
        tx(
          'In Tamil Nadu, ask at the CMCHIS desk. Confirm the 70-plus cover on pmjay.gov.in before you travel.',
          'தமிழ்நாட்டில் முதலமைச்சர் காப்பீட்டு மேசையில் கேளுங்கள். பயணத்துக்கு முன் 70 வயது காப்பீட்டை pmjay.gov.in இல் உறுதி செய்யுங்கள்.',
        ),
      ],
    );
  }

  if (tn && flags.pregnant && womanish(gender)) {
    const poorEnough =
      incomeFit(incomeBand, '2.5') !== 'no' ||
      answers.ration === 'priority' ||
      answers.category === 'sc' ||
      answers.category === 'st' ||
      answers.disability === '40';
    add(
      bag,
      'mrmbs',
      poorEnough ? 'likely' : 'possible',
      [tx('You said this person is pregnant or has recently given birth.', 'கர்ப்பமாக உள்ளார் அல்லது அண்மையில் பிரசவித்துள்ளார் என்று சொன்னீர்கள்.')],
      [
        tx(
          'Register early with the village health nurse. The total is up to ₹18,000 for a first or second child, and ₹8,000 for a third or later child or a mother from another state.',
          'விரைவில் கிராம சுகாதார செவிலியரிடம் பதிவு செய்யுங்கள். முதல் அல்லது இரண்டாவது குழந்தைக்கு மொத்தம் ₹18,000 வரை. மூன்றாவது அல்லது பிந்தைய குழந்தைக்கும் வேறு மாநிலத் தாய்க்கும் ₹8,000.',
        ),
      ],
    );
    const centralFit = incomeFit(incomeBand, '8');
    if (centralFit !== 'no' || answers.category === 'sc' || answers.category === 'st' || answers.disability === '40') {
      add(
        bag,
        'pmmvy',
        'possible',
        [tx('Pregnancy is one of the PMMVY conditions.', 'கர்ப்பம் மாத்ரு வந்தனாவின் நிபந்தனைகளில் ஒன்று.')],
        [
          tx(
            'In Tamil Nadu this amount may already be inside the Muthulakshmi Reddy payment. Ask before you expect both in full.',
            'தமிழ்நாட்டில் இந்தத் தொகை முத்துலட்சுமி ரெட்டி பணத்துக்குள் ஏற்கெனவே இருக்கலாம். இரண்டையும் முழுதாக எதிர்பார்க்கும் முன் கேளுங்கள்.',
          ),
        ],
      );
    }
    add(
      bag,
      'jsy',
      'possible',
      [tx('An institutional delivery can qualify for Janani Suraksha.', 'சுகாதார நிலையப் பிரசவம் ஜனனி சுரக்ஷாவுக்குத் தகுதி தரலாம்.')],
      [
        tx(
          'For a birth in a government hospital: ₹700 in a rural area or ₹600 in an urban area. Tamil Nadu pays it in addition to the state maternity benefit. Ask the nurse whether you are eligible.',
          'அரசு மருத்துவமனையில் பிரசவித்தால்: கிராமப் பகுதியில் ₹700, நகரப் பகுதியில் ₹600. தமிழ்நாட்டில் இது மாநில மகப்பேறு உதவிக்குக் கூடுதலாக வழங்கப்படும். நீங்கள் தகுதியானவரா என்று செவிலியரிடம் கேளுங்கள்.',
        ),
      ],
    );
  }

  if (tn && age >= 30) {
    add(
      bag,
      'makkalai-thedi',
      'possible',
      [tx('Doorstep health visits in Tamil Nadu start from the local nurse’s list.', 'தமிழ்நாட்டு வாசல் மருத்துவ வருகை உள்ளூர் செவிலியரின் பட்டியலிலிருந்து தொடங்கும்.')],
      [
        tx(
          'This is a service for long-term illness. It is not cash, and this app cannot see the nurse’s list.',
          'இது நீண்டகார நோய்க்கான சேவை. பணம் அல்ல. செவிலியரின் பட்டியல் இந்தச் செயலிக்குத் தெரியாது.',
        ),
      ],
    );
  }

  const pensionBefore = bag.length;
  pension(answers, bag, notes);
  const pensionShown = bag.slice(pensionBefore).some((item) => item.id.endsWith('pension') || item.id === 'oap');
  const pensionLikely = bag.slice(pensionBefore).some((item) => item.level === 'likely' && (item.id.endsWith('pension') || item.id === 'oap'));

  if (tn && age >= 21 && womanish(gender) && occupation !== 'govt-salaried') {
    const fit = incomeFit(incomeBand, '2.5');
    if (fit !== 'no') {
      if (pensionLikely) {
        notes.push(
          tx(
            'Kalaignar Magalir Urimai Thogai is not listed. A woman who receives a social security pension cannot also get that ₹1,000. In an old-age or disability pension family, another woman who is not the pensioner can still apply.',
            'கலைஞர் மகளிர் உரிமைத் தொகை பட்டியலில் இல்லை. சமூகப் பாதுகாப்பு ஓய்வூதியம் பெறும் பெண் அந்த ₹1,000ஐயும் சேர்த்துப் பெற முடியாது. முதியோர் அல்லது மாற்றுத்திறனாளி ஓய்வூதியக் குடும்பத்தில், ஓய்வூதியம் பெறாத வேறு பெண் விண்ணப்பிக்கலாம்.',
          ),
        );
      } else {
        add(
          bag,
          'kmut',
          fit === 'yes' && !pensionShown ? 'likely' : 'possible',
          [
            tx(
              'A woman of 21 or above in Tamil Nadu, and the income band can fall under ₹2.5 lakh.',
              'தமிழ்நாட்டில் 21 வயது நிரம்பிய பெண். வருமானப் பட்டை ₹2.5 இலட்சத்துக்குள் வரலாம்.',
            ),
          ],
          [
            tx(
              'One woman per family card. Land, electricity use, tax, and a car can still exclude the family. The May 2026 press release still showed ₹1,000.',
              'ஒரு குடும்ப அட்டைக்கு ஒரு பெண். நிலம், மின் பயன்பாடு, வரி, கார் ஆகியவை குடும்பத்தை இன்னும் விலக்கலாம். மே 2026 செய்திக்குறிப்பு இன்னும் ₹1,000ஐக் காட்டியது.',
            ),
            ...(pensionShown
              ? [
                  tx(
                    'If your pension is actually sanctioned, this ₹1,000 stops. The same woman cannot get both.',
                    'உங்கள் ஓய்வூதியம் உண்மையில் வழங்கப்பட்டால் இந்த ₹1,000 நிற்கும். ஒரே பெண் இரண்டையும் பெற முடியாது.',
                  ),
                ]
              : []),
          ],
        );
      }
    }
  }

  if (tn && flags.girlChild && incomeFit(incomeBand, '1.2') !== 'no') {
    add(
      bag,
      'girl-child-protection',
      'possible',
      [tx('There is a girl child in the family.', 'குடும்பத்தில் ஒரு பெண் குழந்தை உள்ளது.')],
      [
        tx(
          'This is a deposit, not cash now. It also needs family-planning surgery, no male child, income within ₹1.2 lakh, and an application before the child turns 3.',
          'இது இப்போதைப் பணம் அல்ல. ஒரு வைப்பு. குடும்பக் கட்டுப்பாடு அறுவை, ஆண் குழந்தை இல்லாமை, ₹1.2 இலட்சத்துக்குள் வருமானம், குழந்தைக்கு 3 ஆவதற்குள் விண்ணப்பம் ஆகியவையும் வேண்டும்.',
        ),
        ...(flags.twoGirlChildren
          ? [
              tx(
                'Two girls map to Scheme II: ₹25,000 deposited for each, still only if there is no male child.',
                'இரண்டு பெண்கள் திட்டம் II: தலா ₹25,000 வைப்பு. ஆண் குழந்தை இல்லை என்றால் மட்டும்.',
              ),
            ]
          : []),
      ],
    );
  }

  if (flags.girlChild) {
    add(
      bag,
      'sukanya',
      'possible',
      [tx('A girl child can have a Sukanya account if she is under 10.', 'பெண் குழந்தைக்கு 10 வயதுக்குள் சுகன்யா கணக்கு திறக்கலாம்.')],
      [
        tx(
          'This is your own savings. The post office will tell you today’s interest rate.',
          'இது உங்கள் சொந்தச் சேமிப்பு. இன்றைய வட்டி விகிதத்தை அஞ்சலகம் சொல்லும்.',
        ),
      ],
    );
  }

  if (flags.breadwinnerDied) {
    add(
      bag,
      'family-relief',
      answers.ration === 'priority' ? 'likely' : 'possible',
      [tx('You said the earning person in the family has died.', 'குடும்பத்தில் சம்பாதித்தவர் இறந்துவிட்டார் என்று சொன்னீர்கள்.')],
      [
        tx(
          'The person who died should have been 18 to 59, and the family on the poverty list. Keep the death certificate and the legal-heir certificate.',
          'இறந்தவர் 18 முதல் 59 வயசுக்குள் இருந்திருக்க வேண்டும். குடும்பம் வறுமைப் பட்டியலில் இருக்க வேண்டும். இறப்புச் சான்றையும் வாரிசுச் சான்றையும் வைத்திருங்கள்.',
        ),
      ],
    );
  }

  if (student === 'school-1-8') {
    add(
      bag,
      'pm-poshan',
      'likely',
      [tx('A child in classes 1 to 8.', '1 முதல் 8 வகுப்புக்குள் ஒரு குழந்தை.')],
      [
        tx(
          'The meal is for government and government-aided schools. There is no cash application.',
          'உணவு அரசு மற்றும் அரசு உதவி பெறும் பள்ளிகளுக்கு. பண விண்ணப்பம் இல்லை.',
        ),
      ],
    );
    if (tn) {
      add(
        bag,
        'breakfast',
        'possible',
        [tx('Classes 1 to 8 in Tamil Nadu can get the school breakfast scheme.', 'தமிழ்நாட்டில் 1 முதல் 8 வகுப்புகளுக்குப் பள்ளிக் காலை உணவுத் திட்டம் கிடைக்கலாம்.')],
        [
          tx(
            'Classes 1 to 5 in government schools and rural aided schools. From 2026-27, also classes 6 to 8 in government and government-aided schools. Ask the school.',
            'அரசுப் பள்ளிகளிலும் ஊரக உதவி பெறும் பள்ளிகளிலும் 1 முதல் 5 வகுப்புகள். 2026-27 முதல் அரசு மற்றும் அரசு உதவி பெறும் பள்ளிகளில் 6 முதல் 8 வகுப்புகளும். பள்ளியில் கேளுங்கள்.',
          ),
        ],
      );
    }
  }

  if (student === 'school-9-12') {
    const nmmsFit = incomeFit(incomeBand, '3.5');
    if (nmmsFit !== 'no') {
      add(
        bag,
        'nmms',
        'possible',
        [tx('The student is in classes 9 to 12.', 'மாணவர் 9 முதல் 12 வகுப்பில் உள்ளார்.')],
        [
          tx(
            'Selection is by a state exam in class 8, with at least 55% marks. The parental income limit on the myScheme page is ₹3.5 lakh a year.',
            'தேர்வு 8ஆம் வகுப்பில் ஒரு மாநிலத் தேர்வால், குறைந்தது 55% மதிப்பெண்ணுடன். myScheme பக்கத்தில் பெற்றோர் வருமான வரம்பு ஆண்டுக்கு ₹3.5 இலட்சம்.',
          ),
        ],
      );
    }
  }

  if (tn) higherEducation(answers, bag, notes);

  const schoolOrCollege: StudentStatus[] = ['school-9-12', 'college'];
  scholarship(bag, 'pre-matric-sc', answers, ['school-9-12'], 'sc');
  scholarship(bag, 'post-matric-sc', answers, schoolOrCollege, 'sc');
  // Pre-matric ST and PM YASASVI pre-matric OBC guidelines cover classes 9 and 10 only.
  scholarship(bag, 'pre-matric-st', answers, ['school-9-12'], 'st');
  scholarship(bag, 'post-matric-st', answers, schoolOrCollege, 'st');
  scholarship(bag, 'pre-matric-obc', answers, ['school-9-12'], 'obc');
  scholarship(bag, 'post-matric-obc', answers, schoolOrCollege, 'obc');

  // DEPwD pre-matric starts at class 9; post-matric runs from class 11 to postgraduate study.
  if (student !== 'none' && student !== 'school-1-8' && answers.disability !== 'none' && incomeFit(incomeBand, '2.5') !== 'no') {
    add(
      bag,
      'disability-scholarship',
      'possible',
      [tx('A student in class 9 or above, and disability was not answered as “no”.', '9ஆம் வகுப்பு அல்லது அதற்கு மேல் படிக்கும் மாணவர். மாற்றுத்திறன் “இல்லை” என்று பதிலளிக்கப்படவில்லை.')],
      [
        tx(
          'Take the government disability certificate, at least 40%, to the scholarship portal. It cannot be held with another scholarship or stipend, so choose the one that pays more.',
          'குறைந்தது 40% உள்ள அரசு மாற்றுத்திறன் சான்றை உதவித்தொகை இணையதளத்துக்கு எடுத்துச் செல்லுங்கள். இதை வேறு உதவித்தொகை அல்லது உதவிப்படியுடன் சேர்த்துப் பெற முடியாது. அதிகம் தரும் ஒன்றைத் தேர்ந்தெடுங்கள்.',
        ),
      ],
    );
  }

  if (answers.category === 'unknown' && student !== 'none') {
    notes.push(
      tx(
        'Community was skipped, so caste-linked scholarships were not checked. You can add it and run again. It is optional.',
        'சமூகம் தவிர்க்கப்பட்டது. அதனால் சாதியுடன் இணைந்த உதவித்தொகைகள் பார்க்கப்படவில்லை. அதைச் சேர்த்து மீண்டும் இயக்கலாம். அது கட்டாயம் அல்ல.',
      ),
    );
  }

  if (flags.ownsCultivableLand && occupation !== 'govt-salaried') {
    add(
      bag,
      'pm-kisan',
      'likely',
      [tx('The family has cultivable land.', 'குடும்பத்திடம் விவசாய நிலம் உள்ளது.')],
      [
        tx(
          'The name must be in the land record. Income-tax payers and government employees other than Group D are excluded. The revised guidelines are not limited to 2 hectares.',
          'பெயர் நிலப் பதிவில் இருக்க வேண்டும். வருமான வரி செலுத்துவோர், மற்றும் டி குழு தவிர்த்த அரசு ஊழியர்கள், விலக்கு. திருத்திய வழிகாட்டுதல் 2 ஹெக்டேருக்குள் மட்டுமல்ல.',
        ),
      ],
    );
    add(
      bag,
      'pmfby',
      'possible',
      [tx('Land is being cultivated, so crop insurance is worth a seasonal check.', 'நிலம் உழப்படுகிறது. அதனால் பயிர்க் காப்பீட்டைப் பருவந்தோறும் பார்க்க வேண்டும்.')],
      [
        tx(
          'Only a notified crop in a notified season. This is insurance. You pay a share of the premium.',
          'அறிவிக்கப்பட்ட பருவத்தில் அறிவிக்கப்பட்ட பயிர் மட்டும். இது காப்பீடு. முனைமத்தின் ஒரு பங்கை நீங்கள் செலுத்துவீர்கள்.',
        ),
      ],
    );
  }

  if (tn && age >= 18 && age <= 70 && (occupation === 'farmer' || occupation === 'agri-labour' || flags.ownsCultivableLand)) {
    add(
      bag,
      'cmupt',
      age <= 65 ? 'likely' : 'possible',
      [
        tx(
          'Farm work in Tamil Nadu. Registration as a member is for ages 18 to 65.',
          'தமிழ்நாட்டில் விவசாய வேலை. உறுப்பினர் பதிவு 18 முதல் 65 வயசுக்கு.',
        ),
      ],
      [
        tx(
          'Small farmers in the rule own up to 2.5 acres of wetland or 5 acres of dry land. The ₹1,200 old-age line is the same social security pension, not an extra payment.',
          'விதியில் சிறு விவசாயிகள் 2.5 ஏக்கர் நன்செய் அல்லது 5 ஏக்கர் புன்செய் வரை வைத்திருப்பர். ₹1,200 முதுமை வரி அதே சமூகப் பாதுகாப்பு ஓய்வூதியம். கூடுதல் பணம் அல்ல.',
        ),
      ],
    );
  }

  if (age >= 18 && rural(answers) && occupation !== 'govt-salaried') {
    add(
      bag,
      'mgnrega',
      'likely',
      [tx('A rural district, and age 18 or above.', 'ஒரு ஊரக மாவட்டம். வயது 18 அல்லது அதற்கு மேல்.')],
      [
        tx(
          'Chennai is not treated as rural. From 1 July 2026 the guarantee is up to 125 days under VB-G RAM G. Ask the panchayat for a job card. This app does not print this year’s wage.',
          'சென்னை ஊரகமாக எடுத்துக்கொள்ளப்படவில்லை. 1 ஜூலை 2026 முதல் வி.பி.-ஜி ராம் ஜி திட்டத்தில் 125 நாள் வரை வேலை உறுதி. வேலை அட்டைக்கு ஊராட்சியில் கேளுங்கள். இந்த ஆண்டு கூலியை இந்தச் செயலி எழுதவில்லை.',
        ),
      ],
    );
  }

  if (flags.kutchaOrHomeless && rural(answers)) {
    add(
      bag,
      'pmay-g',
      'possible',
      [tx('You said the house is kutcha, or there is no house.', 'வீடு குடிசை, அல்லது வீடு இல்லை என்று சொன்னீர்கள்.')],
      [
        tx(
          'Your name has to already be on the gram panchayat list. The plain-area assistance is ₹1.20 lakh. Nobody can add a name for a fee.',
          'உங்கள் பெயர் ஏற்கெனவே கிராம ஊராட்சிப் பட்டியலில் இருக்க வேண்டும். சமவெளி உதவி ₹1.20 இலட்சம். கட்டணத்துக்கு யாரும் பெயரைச் சேர்க்க முடியாது.',
        ),
      ],
    );
  }

  if (age >= 18 && womanish(gender) && (answers.ration === 'priority' || incomeFit(incomeBand, '2.5') !== 'no')) {
    add(
      bag,
      'ujjwala',
      'possible',
      [tx('An adult woman in a lower-income household.', 'குறைந்த வருமானக் குடும்பத்தில் ஒரு வயது வந்த பெண்.')],
      [
        tx(
          'Only if the household does not already have an LPG connection. The connection comes with a free first refill and stove. Later refills are paid.',
          'குடும்பத்திடம் ஏற்கெனவே எல்பிஜி இணைப்பு இல்லை என்றால் மட்டும். இணைப்புடன் முதல் நிரப்பும் அடுப்பும் இலவசம். பிந்தைய நிரப்புகளுக்குப் பணம் கட்ட வேண்டும்.',
        ),
      ],
    );
  }

  if (age >= 18 && age <= 70) {
    add(
      bag,
      'pmsby',
      'possible',
      [tx(`Age ${age} is inside 18 to 70.`, `வயது ${age} 18 முதல் 70க்குள் உள்ளது.`)],
      [
        tx(
          'This is insurance you pay for. Read the premium on jansuraksha.gov.in. A bank account is required.',
          'இதை நீங்கள் பணம் கொடுத்து வாங்கும் காப்பீடு. முனைமத்தை jansuraksha.gov.in இல் படியுங்கள். வங்கிக் கணக்கு வேண்டும்.',
        ),
      ],
    );
  }
  if (age >= 18 && age <= 50) {
    add(
      bag,
      'pmjjby',
      'possible',
      [tx(`Age ${age} is inside 18 to 50.`, `வயது ${age} 18 முதல் 50க்குள் உள்ளது.`)],
      [
        tx(
          'Life insurance, not a living grant. Confirm the premium at the bank on the day you sign.',
          'ஆயுள் காப்பீடு. வாழ்வாதார மானியம் அல்ல. கையெழுத்திடும் நாளில் முனைமத்தை வங்கியில் உறுதி செய்யுங்கள்.',
        ),
      ],
    );
  }
  if (age >= 18 && age <= 40 && occupation !== 'govt-salaried') {
    add(
      bag,
      'apy',
      'possible',
      [tx('Age is inside the 18 to 40 joining window.', 'வயது 18 முதல் 40 சேர்க்கை சாளரத்துக்குள் உள்ளது.')],
      [
        tx(
          'You pay a contribution. Income-tax payers are not eligible. Ask the bank for the chart. This app does not guess the monthly amount.',
          'நீங்கள் ஒரு பங்களிப்பைச் செலுத்துவீர்கள். வருமான வரி செலுத்துவோர் தகுதியற்றவர்கள். அட்டவணைக்கு வங்கியில் கேளுங்கள். மாதத் தொகையை இந்தச் செயலி ஊகிக்கவில்லை.',
        ),
      ],
    );
  }

  if (occupation === 'artisan' && age >= 18) {
    add(
      bag,
      'pm-vishwakarma',
      'likely',
      [tx('You described the work as an artisan or craft.', 'வேலையைக் கைத்தொழில் அல்லது கைவினை என்று சொன்னீர்கள்.')],
      [
        tx(
          'The trade must be one of the 18 on pmvishwakarma.gov.in. The loan is repaid. Government families are excluded.',
          'தொழில் pmvishwakarma.gov.in இலுள்ள 18ல் ஒன்றாக இருக்க வேண்டும். கடன் திருப்பிச் செலுத்தப்படும். அரசுக் குடும்பங்கள் விலக்கு.',
        ),
      ],
    );
  }

  const unorganisedOccupations: Occupation[] = ['farmer', 'agri-labour', 'daily-wage', 'artisan', 'homemaker', 'unemployed', 'other'];
  // The e-Shram portal sets a minimum age of 16 and no upper age limit.
  if (age >= 16 && (flags.unorganizedWorker || unorganisedOccupations.includes(occupation))) {
    add(
      bag,
      'eshram',
      'possible',
      [tx('The work looks unorganised, or you asked to include that registration.', 'வேலை முறைசாராததாகத் தெரிகிறது, அல்லது அந்தப் பதிவைச் சேர்க்கச் சொன்னீர்கள்.')],
      [
        tx(
          'The card does not pay cash. Registration is free. Keep it for schemes that ask for it.',
          'அட்டை பணம் தராது. பதிவு இலவசம். அதைக் கேட்கும் திட்டங்களுக்காக வைத்திருங்கள்.',
        ),
      ],
    );
  }

  const matches: Match[] = bag.map((item) => {
    const scheme = schemeById(item.id);
    if (!scheme) throw new Error(`Missing scheme ${item.id}`);
    return { scheme, level: item.level, reasons: item.reasons, caveats: item.caveats };
  });

  matches.sort((a, b) => {
    if (a.level !== b.level) return a.level === 'likely' ? -1 : 1;
    const category = CATEGORY_ORDER.indexOf(a.scheme.category) - CATEGORY_ORDER.indexOf(b.scheme.category);
    if (category !== 0) return category;
    return a.scheme.id.localeCompare(b.scheme.id);
  });

  return { matches, notes };
}

export function matchIds(report: MatchReport, level?: MatchLevel): string[] {
  return report.matches.filter((match) => (level ? match.level === level : true)).map((match) => match.scheme.id);
}
