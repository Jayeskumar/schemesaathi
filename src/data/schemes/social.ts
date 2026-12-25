import { docs } from '../docs';
import { scheme } from '../scheme';
import { tx } from '../text';

const pensionDocs = [docs.aadhaar, docs.age, docs.ration, docs.bank, docs.photo, docs.residence];
const pensionSource = 'https://cms.tn.gov.in/cms_migrated/document/docfiles/revenue_e_pn_2026_27.pdf';
const charter = 'https://cms.tn.gov.in/cms_migrated/document/docfiles/swwe_e_cc_2025_26.pdf';

const onePension = tx(
  'The taluk office pays one social security pension. Amounts on this page are not added together.',
  'வட்டாட்சியர் அலுவலகம் ஒரு சமூகப் பாதுகாப்பு ஓய்வூதியத்தையே தரும். இந்தப் பக்கத்திலுள்ள தொகைகளைக் கூட்ட வேண்டாம்.',
);

export const socialSchemes = [
  scheme({
    id: 'kmut',
    name: tx('Kalaignar Magalir Urimai Thogai', 'கலைஞர் மகளிர் உரிமைத் தொகை'),
    category: 'women',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx('₹1,000 a month for an eligible woman head of family', 'தகுதியான குடும்பத் தலைவிக்கு மாதம் ₹1,000'),
    summary: tx(
      'A monthly transfer to one eligible woman in a family that meets the income, land, and electricity tests.',
      'வருமானம், நிலம், மின்சார அளவு ஆகியவற்றுக்குள் வரும் குடும்பத்தில் ஒரு தகுதியான பெண்ணுக்கு மாதப் பணம்.',
    ),
    plain: tx(
      'One woman in the family, aged 21 or above, can receive ₹1,000 a month if the family’s yearly income is below ₹2.5 lakh, the land is within the limit, and the house uses under 3,600 units of electricity a year. Families already on a social security pension are usually left out. But if the family’s pension is an old-age pension (national old-age scheme, farmers’ security scheme or a workers’ welfare board) or a Revenue Department disability pension, another eligible woman who is not the pensioner can still apply.',
      'குடும்பத்தில் 21 வயது நிரம்பிய ஒரு பெண் மாதம் ₹1,000 பெறலாம். குடும்ப ஆண்டு வருமானம் ₹2.5 இலட்சத்துக்குக் கீழ் இருக்க வேண்டும். நிலம் வரம்புக்குள் இருக்க வேண்டும். வீட்டு மின்சாரம் ஆண்டுக்கு 3,600 யூனிட்டுக்குள் இருக்க வேண்டும். ஏற்கெனவே சமூகப் பாதுகாப்பு ஓய்வூதியம் பெறும் குடும்பங்கள் பொதுவாக இதில் சேராது. ஆனால் அந்த ஓய்வூதியம் முதியோர் ஓய்வூதியம் (தேசிய முதியோர் திட்டம், உழவர் பாதுகாப்புத் திட்டம், அல்லது தொழிலாளர் நல வாரியம்) அல்லது வருவாய்த் துறை மாற்றுத்திறனாளி ஓய்வூதியம் என்றால், ஓய்வூதியம் பெறாத, தகுதியுள்ள வேறு பெண் விண்ணப்பிக்கலாம்.',
    ),
    benefits: [
      tx('₹1,000 credited each month to the woman’s bank account.', 'பெண்ணின் வங்கிக் கணக்கில் ஒவ்வொரு மாதமும் ₹1,000.'),
      tx(
        'As of the 14 May 2026 press release, the payment in force was still ₹1,000.',
        '14 மே 2026 செய்திக்குறிப்பின்படி அப்போது வழங்கப்பட்ட தொகை ₹1,000 ஆகவே இருந்தது.',
      ),
    ],
    documents: [docs.aadhaar, docs.ration, docs.bank],
    applyUrl: 'https://kmut.tn.gov.in/',
    whereToGo: tx(
      'The special camp at the fair-price shop where the family card is registered, when the government opens enrolment. New rounds are announced. Do not pay an agent.',
      'குடும்ப அட்டை உள்ள நியாய விலைக் கடையின் சிறப்பு முகாம், அரசு பதிவைத் திறக்கும் போது. புதிய சுற்று அறிவிக்கப்படும். முகவருக்குப் பணம் கொடுக்க வேண்டாம்.',
    ),
    sourceUrl: 'https://kmut.tn.gov.in/about-kmut.html',
    sourceLabel: tx(
      'Official Magalir Urimai Thogai page, and the 14 May 2026 Tamil Nadu press release confirming ₹1,000',
      'அதிகாரப்பூர்வ மகளிர் உரிமைத் தொகைப் பக்கம், மற்றும் ₹1,000ஐ உறுதிப்படுத்திய 14 மே 2026 தமிழ்நாடு செய்திக்குறிப்பு',
    ),
    certainty: 'cited',
    uncertainty: tx(
      'A higher monthly amount has been discussed in public. This dataset keeps ₹1,000 until the portal itself shows a new figure.',
      'அதிக மாதத் தொகை பேசப்பட்டுள்ளது. இணையதளமே புதிய எண்ணைக் காட்டும் வரை இந்தத் தரவு ₹1,000ஐ வைத்திருக்கிறது.',
    ),
    caution: tx(
      'Also excluded: income-tax payers, many government and public-sector families, people who own a car or similar four-wheeler, and families already on a social security pension, except as described above. A family with a member on a disability maintenance allowance from the Differently Abled Welfare Department can still apply. The income and land proofs are not attached with the application. The office checks them.',
      'மேலும் விலக்கு: வருமான வரி செலுத்துவோர், பல அரசு மற்றும் பொதுத் துறைக் குடும்பங்கள், கார் போன்ற நான்கு சக்கர வாகனம் வைத்திருப்போர், மேலே சொன்ன விதிவிலக்கு தவிர ஏற்கெனவே சமூகப் பாதுகாப்பு ஓய்வூதியம் பெறும் குடும்பங்கள். மாற்றுத்திறனாளிகள் நலத் துறையின் பராமரிப்பு உதவித்தொகை பெறும் உறுப்பினர் உள்ள குடும்பம் விண்ணப்பிக்கலாம். வருமான மற்றும் நிலச் சான்றை விண்ணப்பத்துடன் இணைக்க வேண்டியதில்லை. அலுவலகம் பார்க்கும்.',
    ),
  }),
  scheme({
    id: 'disability-pension',
    name: tx('Differently Abled Pension Scheme', 'மாற்றுத்திறனாளி ஓய்வூதியத் திட்டம்'),
    category: 'pension',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx('₹1,500 a month', 'மாதம் ₹1,500'),
    summary: tx(
      'Tamil Nadu’s pension for a person with a disability of 40% or more, from age 18.',
      '18 வயதிலிருந்து 40% அல்லது அதற்கு மேல் மாற்றுத்திறன் உள்ளவருக்கான தமிழ்நாட்டு ஓய்வூதியம்.',
    ),
    plain: tx(
      'If a government medical board has certified at least 40% disability, and you are 18 or older, ask the taluk office about ₹1,500 a month. If you earn, the 2026-27 policy note sets an income ceiling of ₹3 lakh a year. Unemployed people are also covered.',
      'அரசு மருத்துவக் குழு குறைந்தது 40% மாற்றுத்திறன் என்று சான்று தந்திருந்தால், உங்களுக்கு 18 வயது நிரம்பியிருந்தால், மாதம் ₹1,500 பற்றி வட்டாட்சியர் அலுவலகத்தில் கேளுங்கள். நீங்கள் சம்பாதித்தால் 2026-27 கொள்கைக் குறிப்பு ஆண்டு வருமான உச்சவரம்பை ₹3 இலட்சம் என்று வைக்கிறது. வேலையில்லாதவர்களும் அடங்குவர்.',
    ),
    benefits: [
      tx(
        '₹1,500 a month, as stated in the Revenue and Disaster Management Policy Note 2026-27.',
        '2026-27 வருவாய் மற்றும் பேரிடர் மேலாண்மைக் கொள்கைக் குறிப்பின்படி மாதம் ₹1,500.',
      ),
      tx(
        'A festival dhoti or saree, and rice under the food-security rules, for pensioners.',
        'ஓய்வூதியர்களுக்குப் பண்டிகை வேட்டி அல்லது சேலை, மற்றும் உணவுப் பாதுகாப்பு விதிகளின்படி அரிசி.',
      ),
      tx(
        'Where the person is also on the central disability pension list, the Centre pays a share of this same pension.',
        'நபர் மத்திய மாற்றுத்திறன் ஓய்வூதியப் பட்டியலிலும் இருந்தால், இந்த ஒரே ஓய்வூதியத்தின் ஒரு பங்கை மத்திய அரசு தரும்.',
      ),
    ],
    documents: [...pensionDocs, docs.disability],
    applyUrl: 'https://www.cra.tn.gov.in/online_sssp_t.php',
    whereToGo: tx(
      'The taluk office or the online social-security pension page of the Commissionerate of Revenue Administration. Take the disability certificate.',
      'வட்டாட்சியர் அலுவலகம், அல்லது வருவாய் நிர்வாக ஆணையரகத்தின் இணைய ஓய்வூதியப் பக்கம். மாற்றுத்திறன் சான்று எடுத்துச் செல்லுங்கள்.',
    ),
    sourceUrl: pensionSource,
    sourceLabel: tx(
      'Tamil Nadu Revenue and Disaster Management Department, Policy Note 2026-27, section 2.11',
      'தமிழ்நாடு வருவாய் மற்றும் பேரிடர் மேலாண்மைத் துறை, கொள்கைக் குறிப்பு 2026-27, பிரிவு 2.11',
    ),
    certainty: 'cited',
    caution: onePension,
  }),
  scheme({
    id: 'widow-pension',
    name: tx('Destitute Widow Pension', 'ஆதரவற்ற விதவை ஓய்வூதியம்'),
    category: 'pension',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx('₹1,200 a month from age 18', '18 வயதிலிருந்து மாதம் ₹1,200'),
    summary: tx(
      'A pension for a destitute widow. The state rule starts at 18. Fixed assets must not exceed ₹1 lakh.',
      'ஆதரவற்ற விதவைக்கான ஓய்வூதியம். மாநில விதி 18 வயதில் தொடங்குகிறது. நிலையான சொத்து ₹1 இலட்சத்துக்குள் இருக்க வேண்டும்.',
    ),
    plain: tx(
      'A widow with no one to support her can ask for ₹1,200 a month from age 18. The office checks assets. If you are also on the central widow list, that central share is part of this same ₹1,200, not a second pension. The central widow pension itself starts at 40.',
      'ஆதரவு இல்லாத விதவை 18 வயதிலிருந்து மாதம் ₹1,200 கேட்கலாம். அலுவலகம் சொத்தைப் பார்க்கும். நீங்கள் மத்திய விதவைப் பட்டியலிலும் இருந்தால் அந்த மத்தியப் பங்கு இந்த ஒரே ₹1,200க்குள் அடங்கும். இரண்டாவது ஓய்வூதியம் அல்ல. மத்திய விதவை ஓய்வூதியமே 40 வயதில் தொடங்கும்.',
    ),
    benefits: [
      tx('₹1,200 a month.', 'மாதம் ₹1,200.'),
      tx(
        'Eligibility in the 2026-27 policy note: destitute widow, age 18 or above, fixed assets not exceeding ₹1,00,000.',
        '2026-27 கொள்கைக் குறிப்புத் தகுதி: ஆதரவற்ற விதவை, 18 வயது அல்லது அதற்கு மேல், நிலையான சொத்து ₹1,00,000க்கு மிகாமல்.',
      ),
    ],
    documents: [...pensionDocs],
    applyUrl: 'https://www.cra.tn.gov.in/online_sssp_t.php',
    whereToGo: tx(
      'The taluk office. Ask for the destitute widow pension. Carry Aadhaar, the family card, a bank passbook, and age proof.',
      'வட்டாட்சியர் அலுவலகம். ஆதரவற்ற விதவை ஓய்வூதியம் என்று கேளுங்கள். ஆதார், குடும்ப அட்டை, வங்கி பாஸ் புத்தகம், வயது சான்று எடுத்துச் செல்லுங்கள்.',
    ),
    sourceUrl: pensionSource,
    sourceLabel: tx(
      'Policy Note 2026-27, Revenue and Disaster Management, Table 2.2',
      'கொள்கைக் குறிப்பு 2026-27, வருவாய் மற்றும் பேரிடர் மேலாண்மை, அட்டவணை 2.2',
    ),
    certainty: 'cited',
    caution: onePension,
  }),
  scheme({
    id: 'deserted-pension',
    name: tx('Pension for destitute or deserted wives', 'ஆதரவற்ற அல்லது கைவிடப்பட்ட மனைவிகளுக்கான ஓய்வூதியம்'),
    category: 'pension',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx('₹1,200 a month from age 30', '30 வயதிலிருந்து மாதம் ₹1,200'),
    summary: tx(
      'For a woman who has been deserted for at least five years, or who has a court separation, and who is destitute.',
      'குறைந்தது ஐந்து ஆண்டுகள் கைவிடப்பட்ட, அல்லது நீதிமன்றப் பிரிவினை உள்ள, ஆதரவற்ற பெண்ணுக்கு.',
    ),
    plain: tx(
      'If your husband has left and five years have passed, or a court has recorded the separation, and no one supports you, ask about ₹1,200 a month from age 30. This is the same pension system as the widow pension. You do not receive both.',
      'கணவர் பிரிந்து ஐந்து ஆண்டுகள் ஆகியிருந்தால், அல்லது நீதிமன்றம் பிரிவினையைப் பதிவு செய்திருந்தால், யாரும் உங்களை ஆதரிக்கவில்லை என்றால், 30 வயதிலிருந்து மாதம் ₹1,200 பற்றிக் கேளுங்கள். இது விதவை ஓய்வூதியம் உள்ள அதே அமைப்பு. இரண்டையும் பெற முடியாது.',
    ),
    benefits: [
      tx(
        '₹1,200 a month. Age 30 or above. Deserted for five years, or a legal separation. Fixed assets not above ₹1 lakh.',
        'மாதம் ₹1,200. வயது 30 அல்லது அதற்கு மேல். ஐந்து ஆண்டு கைவிடப்படல், அல்லது சட்டப் பிரிவினை. நிலையான சொத்து ₹1 இலட்சத்துக்கு மேல் இல்லை.',
      ),
    ],
    documents: [...pensionDocs],
    applyUrl: 'https://www.cra.tn.gov.in/online_sssp_t.php',
    whereToGo: tx(
      'The taluk office, with whatever paper you have about the separation. The village administrative officer can guide the certificate.',
      'பிரிவினை பற்றிய உங்களிடமுள்ள ஆவணத்துடன் வட்டாட்சியர் அலுவலகம். சான்றுக்கு கிராம நிர்வாக அலுவலர் வழி காட்டுவார்.',
    ),
    sourceUrl: pensionSource,
    sourceLabel: tx(
      'Policy Note 2026-27, Table 2.2, Destitute/Deserted Wives Pension',
      'கொள்கைக் குறிப்பு 2026-27, அட்டவணை 2.2, ஆதரவற்ற / கைவிடப்பட்ட மனைவி ஓய்வூதியம்',
    ),
    certainty: 'cited',
    caution: onePension,
  }),
  scheme({
    id: 'unmarried-pension',
    name: tx(
      'Pension for poor unmarried women aged 50 or above',
      '50 வயது நிரம்பிய ஏழைத் திருமணமாகாத பெண்களுக்கான ஓய்வூதியம்',
    ),
    category: 'pension',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx('₹1,200 a month', 'மாதம் ₹1,200'),
    summary: tx(
      'For a destitute unmarried woman of 50 or above, with fixed assets not above ₹1 lakh.',
      '50 வயது நிரம்பிய ஆதரவற்ற திருமணமாகாத பெண்ணுக்கு. நிலையான சொத்து ₹1 இலட்சத்துக்கு மேல் இருக்கக்கூடாது.',
    ),
    plain: tx(
      'If you are 50 or older, never married, and no one supports you, the taluk office can be asked about ₹1,200 a month.',
      'உங்களுக்கு 50 அல்லது அதற்கு மேல் வயதாகி, திருமணம் ஆகவில்லை, யாரும் உங்களை ஆதரிக்கவில்லை என்றால், மாதம் ₹1,200 பற்றி வட்டாட்சியர் அலுவலகத்தில் கேட்கலாம்.',
    ),
    benefits: [
      tx('₹1,200 a month under the 2026-27 policy note.', '2026-27 கொள்கைக் குறிப்பின்படி மாதம் ₹1,200.'),
    ],
    documents: [...pensionDocs],
    applyUrl: 'https://www.cra.tn.gov.in/online_sssp_t.php',
    whereToGo: tx('The taluk office.', 'வட்டாட்சியர் அலுவலகம்.'),
    sourceUrl: pensionSource,
    sourceLabel: tx(
      'Policy Note 2026-27, pension for unmarried poor women aged 50 and above',
      'கொள்கைக் குறிப்பு 2026-27, 50 வயது நிரம்பிய திருமணமாகாத ஏழைப் பெண்களுக்கான ஓய்வூதியம்',
    ),
    certainty: 'cited',
    caution: onePension,
  }),
  scheme({
    id: 'oap',
    name: tx('Old Age Pension', 'முதியோர் ஓய்வூதியம்'),
    category: 'pension',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx('₹1,200 a month from age 60', '60 வயதிலிருந்து மாதம் ₹1,200'),
    summary: tx(
      'Tamil Nadu’s old-age pension for a destitute person of 60 or above. The central Indira Gandhi pension is a share of this payment when the person is on that list.',
      '60 வயது நிரம்பிய ஆதரவற்றவருக்கான தமிழ்நாட்டு முதியோர் ஓய்வூதியம். நபர் மத்தியப் பட்டியலில் இருந்தால் இந்திரா காந்தி ஓய்வூதியம் இந்தத் தொகையின் ஒரு பங்கு.',
    ),
    plain: tx(
      'From age 60, if no one can support you, ask the taluk office for ₹1,200 a month. You will not get a separate central pension on top. The Centre, where it contributes, pays a part of the same amount.',
      '60 வயதிலிருந்து உங்களை யாரும் ஆதரிக்க முடியவில்லை என்றால், வட்டாட்சியர் அலுவலகத்தில் மாதம் ₹1,200 கேளுங்கள். அதன் மேல் தனி மத்திய ஓய்வூதியம் கிடைக்காது. மத்திய அரசு பங்களிக்கும் இடத்தில் அதே தொகையின் ஒரு பகுதியைத் தரும்.',
    ),
    benefits: [
      tx('₹1,200 a month for old-age pensioners in the 2026-27 policy note.', '2026-27 கொள்கைக் குறிப்பில் முதியோர் ஓய்வூதியர்களுக்கு மாதம் ₹1,200.'),
      tx(
        'A revenue administration table shows a central share of ₹200 a month from age 60 to 79 under the Indira Gandhi National Old Age Pension, inside the state payment.',
        'வருவாய் நிர்வாக அட்டவணை ஒன்று, 60 முதல் 79 வயது வரை இந்திரா காந்தி தேசிய முதியோர் ஓய்வூதியத்தின் கீழ் மாதம் ₹200 மத்தியப் பங்கை மாநிலத் தொகைக்குள் காட்டுகிறது.',
      ),
    ],
    documents: [...pensionDocs],
    applyUrl: 'https://www.cra.tn.gov.in/online_sssp_t.php',
    whereToGo: tx(
      'The taluk office. Landless farm workers may be routed through the farmers’ security scheme, which pays the same ₹1,200.',
      'வட்டாட்சியர் அலுவலகம். நிலமற்ற விவசாயத் தொழிலாளர்கள் உழவர் பாதுகாப்புத் திட்டம் வழியாக அனுப்பப்படலாம். அதுவும் அதே ₹1,200.',
    ),
    sourceUrl: pensionSource,
    sourceLabel: tx(
      'Policy Note 2026-27, section 2.11, and the Commissionerate of Revenue Administration scheme table',
      'கொள்கைக் குறிப்பு 2026-27, பிரிவு 2.11, மற்றும் வருவாய் நிர்வாக ஆணையரகத் திட்ட அட்டவணை',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The amount the person receives, ₹1,200, is in the 2026-27 policy note. The central share after age 80 should be confirmed at the taluk, because the public table is clearest for ages 60 to 79.',
      'நபர் பெறும் தொகை ₹1,200 என்பது 2026-27 கொள்கைக் குறிப்பில் உள்ளது. 80 வயதுக்குப் பின் மத்தியப் பங்கை வட்டாட்சியரிடம் உறுதி செய்யுங்கள். பொது அட்டவணை 60 முதல் 79 வரை தெளிவாக உள்ளது.',
    ),
    caution: onePension,
  }),
  scheme({
    id: 'girl-child-protection',
    name: tx(
      'Chief Minister’s Girl Child Protection Scheme',
      'முதலமைச்சரின் பெண் குழந்தை பாதுகாப்புத் திட்டம்',
    ),
    category: 'women',
    benefitKind: 'savings',
    government: 'tamil-nadu',
    headline: tx(
      'A fixed deposit of ₹50,000 for one girl, or ₹25,000 for each of two girls',
      'ஒரு பெண் குழந்தைக்கு ₹50,000 வைப்பு. இரண்டு பெண் குழந்தைகளுக்கு தலா ₹25,000',
    ),
    summary: tx(
      'A deposit in the girl child’s name, paid to her at 18 if she sits the class 10 public exam. It is not cash for the parents now.',
      'பெண் குழந்தையின் பெயரில் ஒரு வைப்பு. அவள் 18 வயதில் பத்தாம் வகுப்புப் பொதுத் தேர்வு எழுதினால் அந்தப் பணம் அவளுக்கு. இது இப்போது பெற்றோருக்குக் கிடைக்கும் பணம் அல்ல.',
    ),
    plain: tx(
      'This scheme puts money aside for a daughter. The family must have only girls, no boy, and a parent must have undergone family-planning surgery before turning 40. Apply before the child turns 3. The money reaches the daughter at 18, and only if she appears for the class 10 exam.',
      'இந்தத் திட்டம் மகளுக்காகப் பணத்தை ஒதுக்கி வைக்கிறது. குடும்பத்தில் பெண் குழந்தைகள் மட்டும் இருக்க வேண்டும். ஆண் குழந்தை இருக்கக்கூடாது. பெற்றோரில் ஒருவர் 40 வயதுக்குள் குடும்பக் கட்டுப்பாடு அறுவை செய்திருக்க வேண்டும். குழந்தைக்கு 3 வயது ஆவதற்குள் விண்ணப்பிக்க வேண்டும். பணம் 18 வயதில் மகளிடம் சேரும். அவள் பத்தாம் வகுப்புப் பொதுத் தேர்வு எழுத வேண்டும்.',
    ),
    benefits: [
      tx(
        'Scheme I, one girl: ₹50,000 deposited until she is 18. Scheme II, two girls: ₹25,000 deposited for each.',
        'திட்டம் I, ஒரு பெண்: 18 வயது வரை ₹50,000 வைப்பு. திட்டம் II, இரண்டு பெண்கள்: தலா ₹25,000 வைப்பு.',
      ),
      tx(
        'From the sixth year of the deposit, an annual incentive of ₹1,800 is paid into the girl’s bank account. If she does not sit the class 10 public exam, the deposit returns to the government.',
        'வைப்பின் ஆறாம் ஆண்டிலிருந்து ஆண்டுக்கு ₹1,800 ஊக்கத்தொகை பெண் குழந்தையின் வங்கிக் கணக்கில் சேரும். அவள் பத்தாம் வகுப்புப் பொதுத் தேர்வு எழுதாவிட்டால் வைப்பு அரசுக் கணக்குக்குத் திரும்பும்.',
      ),
    ],
    documents: [
      docs.aadhaar,
      docs.age,
      docs.income,
      docs.sterilisation,
      docs.residence,
      docs.noMaleChild,
      docs.community,
    ],
    applyUrl: charter,
    whereToGo: tx(
      'The district social welfare office or an e-seva centre. The citizen’s charter says the application goes through e-seva.',
      'மாவட்ட சமூக நல அலுவலகம் அல்லது மின்னணு சேவை மையம். குடிமக்கள் பட்டியல் விண்ணப்பம் மின்னணு சேவை வழியாகச் செல்லும் என்று சொல்கிறது.',
    ),
    sourceUrl: charter,
    sourceLabel: tx(
      'Social Welfare and Women Empowerment Department, Citizen’s Charter 2025, section 2.2.1',
      'சமூக நலன் மற்றும் மகளிர் அதிகாரமளித்தல் துறை, குடிமக்கள் பட்டியல் 2025, பிரிவு 2.2.1',
    ),
    certainty: 'cited',
    caution: tx(
      'Yearly family income must not exceed ₹1,20,000. Parents or grandparents need 10 years of domicile in Tamil Nadu. This is easy to misunderstand. Read the charter before you travel.',
      'குடும்ப ஆண்டு வருமானம் ₹1,20,000ஐத் தாண்டக்கூடாது. பெற்றோர் அல்லது பாட்டியருக்குத் தமிழ்நாட்டில் 10 ஆண்டு வாழ்விடம் வேண்டும். இதைத் தவறாகப் புரிந்துகொள்வது எளிது. பயணத்துக்கு முன் பட்டியலைப் படியுங்கள்.',
    ),
  }),
  scheme({
    id: 'sukanya',
    name: tx('Sukanya Samriddhi Account', 'சுகன்யா சம்ரித்தி கணக்கு'),
    category: 'women',
    benefitKind: 'savings',
    government: 'central',
    headline: tx(
      'A savings account for a girl under 10. You deposit the money.',
      '10 வயதுக்குட்பட்ட பெண் குழந்தைக்கான சேமிப்புக் கணக்கு. பணத்தை நீங்களே செலுத்துவீர்கள்.',
    ),
    summary: tx(
      'A small-savings account in a girl’s name at a bank or post office. The interest rate changes when the government notifies a new one.',
      'வங்கி அல்லது அஞ்சலகத்தில் பெண் குழந்தையின் பெயரில் ஒரு சிறு சேமிப்புக் கணக்கு. வட்டி விகிதம் அரசு அறிவிக்கும் போது மாறும்.',
    ),
    plain: tx(
      'This is not a grant. You put money in, the government pays interest, and the account is for the girl’s education and her future. Open it before she turns 10. Ask the post office for today’s interest rate. Do not trust a WhatsApp forward for the rate.',
      'இது மானியம் அல்ல. நீங்கள் பணம் போடுவீர்கள். அரசு வட்டி தரும். கணக்கு பெண் குழந்தையின் படிப்புக்கும் எதிர்காலத்துக்கும். அவளுக்கு 10 வயது ஆவதற்குள் திறக்க வேண்டும். இன்றைய வட்டி விகிதத்தை அஞ்சலகத்தில் கேளுங்கள். விகிதத்துக்கு வாட்ஸ்அப் பகிர்வை நம்ப வேண்டாம்.',
    ),
    benefits: [
      tx(
        'An account for a girl below 10 years, opened by a guardian, at a bank or post office.',
        '10 வயதுக்குட்பட்ட பெண் குழந்தைக்கு பாதுகாவலர் திறக்கும் கணக்கு. வங்கி அல்லது அஞ்சலகம்.',
      ),
      tx(
        'Partial withdrawal is allowed for her education under the scheme rules. The interest rate is notified for each quarter.',
        'திட்ட விதிகளின்படி அவளது படிப்புக்குப் பகுதி எடுப்பு அனுமதிக்கப்படும். வட்டி விகிதம் ஒவ்வொரு காலாண்டும் அறிவிக்கப்படும்.',
      ),
    ],
    documents: [docs.aadhaar, docs.age, docs.bank],
    applyUrl: 'https://www.nsiindia.gov.in/',
    whereToGo: tx(
      'Any India Post office or an authorised bank branch. Take the girl’s birth certificate and the guardian’s Aadhaar.',
      'எந்த இந்திய அஞ்சலகமோ அங்கீகரிக்கப்பட்ட வங்கிக் கிளையோ. பெண் குழந்தையின் பிறப்புச் சான்று மற்றும் பாதுகாவலரின் ஆதாரை எடுத்துச் செல்லுங்கள்.',
    ),
    sourceUrl: 'https://www.nsiindia.gov.in/',
    sourceLabel: tx(
      'National Savings Institute. The live interest rate is on this site or at the post office.',
      'தேசிய சேமிப்பு நிறுவனம். நடப்பு வட்டி விகிதம் இந்தத் தளத்திலோ அஞ்சலகத்திலோ உள்ளது.',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The interest rate is deliberately not printed here, because it changes.',
      'வட்டி விகிதம் மாறுவதால் இங்கே வேண்டுமென்றே எழுதப்படவில்லை.',
    ),
  }),
  scheme({
    id: 'family-relief',
    name: tx(
      'Central relief if the earning person of a poor family dies',
      'ஏழைக் குடும்பத்தின் சம்பாதிப்பவர் இறந்தால் மத்திய நிவாரணம்',
    ),
    category: 'livelihood',
    benefitKind: 'cash',
    government: 'central',
    headline: tx(
      '₹20,000 to the family after the death of the breadwinner',
      'சம்பாதித்தவர் இறந்த பின் குடும்பத்துக்கு ₹20,000',
    ),
    summary: tx(
      'The Tamil Nadu policy note describes a fully central distress relief of ₹20,000, and a separate accident relief, for a below-poverty-line family.',
      'வறுமைக் கோட்டுக்குக் கீழுள்ள குடும்பத்துக்கு ₹20,000 முழு மத்திய துயர நிவாரணத்தையும், தனி விபத்து நிவாரணத்தையும் தமிழ்நாட்டுக் கொள்கைக் குறிப்பு விவரிக்கிறது.',
    ),
    plain: tx(
      'If the person who earned for the family has died between the ages of 18 and 59, and the family is on the poverty list, the heirs can ask for ₹20,000. There is a separate accident amount if the death or the injury was an accident. This is a claim after a death. It is not a pension.',
      'குடும்பத்துக்குச் சம்பாதித்தவர் 18 முதல் 59 வயதுக்குள் இறந்திருந்தால், குடும்பம் வறுமைப் பட்டியலில் இருந்தால், வாரிசுகள் ₹20,000 கேட்கலாம். இறப்பு அல்லது காயம் விபத்து என்றால் தனித் தொகை உண்டு. இது இறப்புக்குப் பின் கேட்கும் உதவி. இது ஓய்வூதியம் அல்ல.',
    ),
    benefits: [
      tx(
        'Distress relief: ₹20,000 to the legal heirs when the primary breadwinner of a below-poverty-line family dies aged 18 to 59. The policy note says this is 100% central funding.',
        'துயர நிவாரணம்: வறுமைக் கோட்டுக்குக் கீழுள்ள குடும்பத்தின் முதன்மை சம்பாதிப்பவர் 18 முதல் 59 வயசுக்குள் இறந்தால் வாரிசுகளுக்கு ₹20,000. கொள்கைக் குறிப்பு இது 100% மத்திய நிதி என்று சொல்கிறது.',
      ),
      tx(
        'Accident relief, also described there: ₹20,000 on death, and ₹7,500 to ₹15,000 for injury, for a breadwinner in the notified kinds of work.',
        'அங்கே விவரிக்கப்படும் விபத்து நிவாரணம்: இறப்புக்கு ₹20,000. காயத்துக்கு ₹7,500 முதல் ₹15,000 வரை. அறிவிக்கப்பட்ட வேலை வகைகளில் இருந்த சம்பாதிப்பவருக்கு.',
      ),
    ],
    documents: [docs.death, docs.legalHeir, docs.aadhaar, docs.bpl, docs.bank],
    applyUrl: 'https://nsap.dord.gov.in/',
    whereToGo: tx(
      'The taluk or village administrative officer. Ask about the National Family Benefit (renamed Pradhan Mantri Parivar Labh Yojana in October 2026) and the distress or accident relief in the revenue department.',
      'வட்டாட்சியர் அல்லது கிராம நிர்வாக அலுவலர். தேசிய குடும்ப நலன் (அக்டோபர் 2026இல் பிரதான் மந்திரி பரிவார் லாப் யோஜனா எனப் பெயர் மாறியது) மற்றும் வருவாய்த் துறையின் துயர அல்லது விபத்து நிவாரணம் பற்றிக் கேளுங்கள்.',
    ),
    sourceUrl: pensionSource,
    sourceLabel: tx(
      'Policy Note 2026-27, sections 2.12 Accident Relief and 2.13 Distress Relief',
      'கொள்கைக் குறிப்பு 2026-27, பிரிவு 2.12 விபத்து நிவாரணம் மற்றும் 2.13 துயர நிவாரணம்',
    ),
    certainty: 'cited',
  }),
];
