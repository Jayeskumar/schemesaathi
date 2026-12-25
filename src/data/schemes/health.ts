import { docs } from '../docs';
import { scheme } from '../scheme';
import { tx } from '../text';

const idPack = [docs.aadhaar, docs.ration, docs.bank, docs.photo];

export const healthSchemes = [
  scheme({
    id: 'cmchis',
    name: tx(
      'Chief Minister’s Comprehensive Health Insurance Scheme (with Ayushman Bharat PM-JAY)',
      'முதலமைச்சரின் விரிவான மருத்துவக் காப்பீட்டுத் திட்டம் (ஆயுஷ்மான் பாரத் பி.எம்-ஜேஏஒய் உடன்)',
    ),
    category: 'health',
    benefitKind: 'insurance',
    government: 'tamil-nadu',
    headline: tx(
      'Cashless hospital treatment up to ₹5 lakh a year for the family',
      'குடும்பத்திற்கு ஆண்டுக்கு ₹5 இலட்சம் வரை பணம் இல்லாமல் மருத்துவமனை சிகிச்சை',
    ),
    summary: tx(
      'A health insurance card for eligible Tamil Nadu families. The hospital bills the insurer for listed procedures.',
      'தகுதியான தமிழ்நாட்டுக் குடும்பங்களுக்கான மருத்துவக் காப்பீட்டு அட்டை. பட்டியலிலுள்ள சிகிச்சைகளுக்கு மருத்துவமனை நிறுவனத்திடம் பில் போடும்.',
    ),
    plain: tx(
      'If your family income is under ₹1.2 lakh a year, you can ask for a health card. Take the card to a listed hospital. For the treatments on their list, you should not have to pay the bill yourself, up to ₹5 lakh in a year for the whole family.',
      'குடும்ப ஆண்டு வருமானம் ₹1.2 இலட்சத்துக்குள் இருந்தால் மருத்துவ அட்டை கேட்கலாம். அந்த அட்டையை பட்டியலிலுள்ள மருத்துவமனைக்குக் கொண்டு செல்லுங்கள். பட்டியலிலுள்ள சிகிச்சைக்கு, குடும்பத்திற்கு ஒரு ஆண்டில் ₹5 இலட்சம் வரை, நீங்களே பணம் கட்ட வேண்டியதில்லை.',
    ),
    benefits: [
      tx(
        'Coverage up to ₹5,00,000 per family per year for listed procedures, on a family floater.',
        'பட்டியலிலுள்ள சிகிச்சைகளுக்கு குடும்பத்திற்கு ஆண்டுக்கு ₹5,00,000 வரை, குடும்ப மிதவை முறையில்.',
      ),
      tx(
        'The scheme runs together with Ayushman Bharat PM-JAY. In Tamil Nadu the card is issued through CMCHIS.',
        'இத்திட்டம் ஆயுஷ்மான் பாரத் பி.எம்-ஜேஏஒயுடன் இணைந்து நடைபெறுகிறது. தமிழ்நாட்டில் அட்டை முதலமைச்சர் காப்பீட்டுத் திட்டம் வழியாக வழங்கப்படுகிறது.',
      ),
      tx(
        'Innuyir Kappom – Nammai Kaakkum 48, the emergency cover for the first 48 hours, sits in the same system. Confirm the current emergency ceiling at the hospital desk.',
        'முதல் 48 மணி நேர அவசர சிகிச்சையான இன்னுயிர் காப்போம் – நம்மைக் காக்கும் 48 இதே அமைப்பில் உள்ளது. அவசர உச்சவரம்பை மருத்துவமனை உதவி மேசையில் கேட்டு உறுதி செய்யுங்கள்.',
      ),
    ],
    documents: [...idPack, docs.income],
    applyUrl: 'https://www.cmchistn.com/eligibility',
    whereToGo: tx(
      'The card desk at the district collectorate, or the help desk at an empanelled hospital. Take the family card, Aadhaar, and an income certificate.',
      'மாவட்ட ஆட்சியர் அலுவலக அட்டை மேசை, அல்லது பட்டியலிலுள்ள மருத்துவமனையின் உதவி மேசை. குடும்ப அட்டை, ஆதார், வருமானச் சான்று எடுத்துச் செல்லுங்கள்.',
    ),
    sourceUrl: 'https://www.cmchistn.com/eligibility',
    sourceLabel: tx(
      'CMCHIS eligibility page, citing G.O. (Ms) No. 560, Health and Family Welfare, 16 December 2021',
      'முதலமைச்சர் காப்பீட்டுத் திட்டத் தகுதிப் பக்கம். அரசாணை எண் 560, சுகாதாரம், 16 டிசம்பர் 2021ஐக் குறிப்பிடுகிறது',
    ),
    certainty: 'cited',
    caution: tx(
      'This is insurance for listed procedures, not cash in hand. A government order has also brought some differently abled families in without the income ceiling. The enrolment desk confirms that.',
      'இது கையில் பணம் அல்ல. பட்டியலிலுள்ள சிகிச்சைக்கான காப்பீடு. மாற்றுத்திறனாளிக் குடும்பங்கள் சிலவற்றுக்கு வருமான உச்சவரம்பு இல்லாமல் சேர்க்கும் அரசாணை உள்ளது. பதிவு மேசை அதை உறுதி செய்யும்.',
    ),
  }),
  scheme({
    id: 'pmjay-70',
    name: tx(
      'Ayushman Bharat PM-JAY cover for every person aged 70 or above',
      '70 வயது நிரம்பிய அனைவருக்குமான ஆயுஷ்மான் பாரத் பி.எம்-ஜேஏஒய் காப்பீடு',
    ),
    category: 'health',
    benefitKind: 'insurance',
    government: 'central',
    headline: tx(
      'Hospital cover of ₹5 lakh a year from age 70, without an income test',
      '70 வயதிலிருந்து வருமான வரம்பு இல்லாமல் ஆண்டுக்கு ₹5 இலட்ச மருத்துவமனை காப்பீடு',
    ),
    summary: tx(
      'The national health cover for senior citizens aged 70 and above. In Tamil Nadu, ask for it at the CMCHIS desk.',
      '70 வயது நிரம்பிய மூத்த குடிமக்களுக்கான தேசிய மருத்துவக் காப்பீடு. தமிழ்நாட்டில் முதலமைச்சர் காப்பீட்டு மேசையில் கேளுங்கள்.',
    ),
    plain: tx(
      'From your 70th birthday, the family income does not decide this cover. Ask the hospital help desk to check the Ayushman card. Do not pay a broker to “activate” it.',
      '70 வயது ஆனதும் குடும்ப வருமானம் இந்தக் காப்பீட்டைத் தடுக்காது. மருத்துவமனை உதவி மேசையில் ஆயுஷ்மான் அட்டையைப் பார்க்கச் சொல்லுங்கள். இதை “செயல்படுத்த” தரகரிடம் பணம் கொடுக்க வேண்டாம்.',
    ),
    benefits: [
      tx(
        '₹5 lakh a year of listed hospital treatment for a person aged 70 or above.',
        '70 வயது நிரம்பிய ஒருவருக்கு ஆண்டுக்கு ₹5 இலட்சம் வரை பட்டியலிலுள்ள மருத்துவமனை சிகிச்சை.',
      ),
    ],
    documents: [docs.aadhaar, docs.age, docs.ration],
    applyUrl: 'https://beneficiary.nha.gov.in/',
    whereToGo: tx(
      'An empanelled hospital help desk, or the CMCHIS desk in Tamil Nadu. You can also check the beneficiary site.',
      'பட்டியலிலுள்ள மருத்துவமனை உதவி மேசை, அல்லது தமிழ்நாட்டில் முதலமைச்சர் காப்பீட்டு மேசை. பயனாளி இணையதளத்திலும் பார்க்கலாம்.',
    ),
    sourceUrl: 'https://pmjay.gov.in/',
    sourceLabel: tx(
      'Ayushman Bharat PM-JAY portal. Confirm the 70-plus rule on this site before you rely on it.',
      'ஆயுஷ்மான் பாரத் பி.எம்-ஜேஏஒய் இணையதளம். 70 வயது விதியை நம்புவதற்கு முன் இந்தத் தளத்தில் உறுதி செய்யுங்கள்.',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The all-senior-citizens expansion was announced nationally. This review did not re-check a Tamil Nadu government order dated 2026. The hospital desk is the confirmation.',
      'அனைத்து மூத்த குடிமக்களுக்கான விரிவாக்கம் நாட்டின் அளவில் அறிவிக்கப்பட்டது. 2026 தமிழ்நாட்டு அரசாணையை இந்தத் தொகுப்பு மீண்டும் சரிபார்க்கவில்லை. மருத்துவமனை மேசையே உறுதி.',
    ),
  }),
  scheme({
    id: 'mrmbs',
    name: tx(
      'Dr. Muthulakshmi Reddy Maternity Benefit Scheme',
      'டாக்டர் முத்துலட்சுமி ரெட்டி மகப்பேறு நல உதவித் திட்டம்',
    ),
    category: 'health',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx(
      'Up to ₹18,000 in cash and nutrition kits for an eligible pregnancy',
      'தகுதியான கர்ப்பத்திற்குப் பணமாகவும் சத்துப் பொட்டலங்களாகவும் ₹18,000 வரை',
    ),
    summary: tx(
      'Tamil Nadu’s maternity support, paid in steps around check-ups, delivery, and the baby’s vaccines. Part of the cash is the central maternity scheme.',
      'தமிழ்நாட்டின் மகப்பேறு உதவி. பரிசோதனை, பிரசவம், குழந்தை தடுப்பூசி ஆகிய நேரங்களில் தவணைகளாக வழங்கப்படும். பணத்தின் ஒரு பகுதி மத்திய மகப்பேறு திட்டம்.',
    ),
    plain: tx(
      'Register the pregnancy early with the village health nurse. For a first or second child the total is ₹18,000, some as money in the bank and some as two nutrition kits. For a third or later child, or a mother who has come from another state, the total is ₹8,000. The nurse knows which instalment is next.',
      'கர்ப்பத்தை விரைவில் கிராம சுகாதார செவிலியரிடம் பதிவு செய்யுங்கள். முதல் அல்லது இரண்டாவது குழந்தைக்கு மொத்தம் ₹18,000. ஒரு பகுதி வங்கியில் பணம். ஒரு பகுதி இரண்டு சத்துப் பொட்டலங்கள். மூன்றாவது அல்லது அதற்குப் பிந்தைய குழந்தைக்கும், வேறு மாநிலத்திலிருந்து வந்த தாய்க்கும் மொத்தம் ₹8,000. அடுத்தத் தவணை எது என்று செவிலியருக்குத் தெரியும்.',
    ),
    benefits: [
      tx(
        'Up to ₹18,000 for a first or second child, as cash plus two nutrition kits. Part of it is the central PMMVY money.',
        'முதல் அல்லது இரண்டாவது குழந்தைக்கு ₹18,000 வரை. பணம் மற்றும் இரண்டு சத்துப் பொட்டலங்கள். அதில் ஒரு பகுதி மத்திய மாத்ரு வந்தனா பணம்.',
      ),
      tx(
        'The state policy note lists a ₹2,000 nutrition kit in the 3rd month, ₹6,000 in the 4th month, a second ₹2,000 kit in the 6th month, ₹6,000 four months after delivery, and ₹2,000 nine months after delivery.',
        'மாநிலக் கொள்கைக் குறிப்பின் பட்டியல்: 3ஆம் மாதம் ₹2,000 சத்துப் பொட்டலம், 4ஆம் மாதம் ₹6,000, 6ஆம் மாதம் இரண்டாவது ₹2,000 பொட்டலம், பிரசவத்திற்கு நான்கு மாதம் கழித்து ₹6,000, பிரசவத்திற்கு ஒன்பது மாதம் கழித்து ₹2,000.',
      ),
      tx(
        'For a third or later birth, and for mothers who have come from another state: ₹8,000 in all, as the two kits and ₹4,000 after delivery.',
        'மூன்றாவது அல்லது அதற்குப் பிந்தைய பிரசவத்துக்கும், வேறு மாநிலத்திலிருந்து வந்த தாய்மார்களுக்கும்: மொத்தம் ₹8,000. இரண்டு சத்துப் பொட்டலங்களும் பிரசவத்திற்குப் பின் ₹4,000உம்.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank, docs.ration, docs.photo],
    applyUrl: 'https://picme.tn.gov.in/',
    whereToGo: tx(
      'The village health nurse, the urban health nurse, or the nearest primary health centre. Registration is on the PICME portal.',
      'கிராம சுகாதார செவிலியர், நகர சுகாதார செவிலியர், அல்லது அருகிலுள்ள ஆரம்ப சுகாதார நிலையம். பதிவு பிக்மி தளத்தில்.',
    ),
    sourceUrl: 'https://cms.tn.gov.in/cms_migrated/document/docfiles/hfw_e_pn_2026_27.pdf',
    sourceLabel: tx(
      'Tamil Nadu Health and Family Welfare Department, Policy Note 2026-27, section 6.6.1 and Table 6.1. Registration is on the PICME portal.',
      'தமிழ்நாடு மக்கள் நல்வாழ்வு மற்றும் குடும்ப நலத் துறை, கொள்கைக் குறிப்பு 2026-27, பிரிவு 6.6.1, அட்டவணை 6.1. பதிவு பிக்மி தளத்தில்.',
    ),
    certainty: 'cited',
    caution: tx(
      'Do not expect this full amount and the full central PMMVY amount as two separate purses. Tamil Nadu builds the central maternity money into this scheme.',
      'இந்த முழுத் தொகையையும், மத்திய மாத்ரு வந்தனாவின் முழுத் தொகையையும் இரண்டு தனி பணப்பைகளாக எதிர்பார்க்க வேண்டாம். தமிழ்நாடு மத்திய மகப்பேறு பணத்தை இந்தத் திட்டத்துக்குள் சேர்த்து வழங்குகிறது.',
    ),
  }),
  scheme({
    id: 'pmmvy',
    name: tx(
      'Pradhan Mantri Matru Vandana Yojana',
      'பிரதான் மந்திரி மாத்ரு வந்தனா யோஜனா',
    ),
    category: 'health',
    benefitKind: 'cash',
    government: 'central',
    headline: tx(
      '₹5,000 for the first living child, and ₹6,000 if the second child is a girl',
      'முதல் குழந்தைக்கு ₹5,000. இரண்டாவது குழந்தை பெண் என்றால் ₹6,000',
    ),
    summary: tx(
      'The central maternity benefit for women in listed groups, including families with income under ₹8 lakh.',
      'பட்டியலிலுள்ள பிரிவுகளைச் சேர்ந்த பெண்களுக்கான மத்திய மகப்பேறு உதவி. ஆண்டு வருமானம் ₹8 இலட்சத்துக்குள் உள்ள குடும்பங்களும் அடங்கும்.',
    ),
    plain: tx(
      'This is the Centre’s maternity money. For a first child it is ₹5,000 in two steps. If the second child is a girl, it is ₹6,000 in one step. In Tamil Nadu, ask the nurse whether this is already inside the Muthulakshmi Reddy payment.',
      'இது மத்திய அரசின் மகப்பேறு பணம். முதல் குழந்தைக்கு இரண்டு தவணைகளில் ₹5,000. இரண்டாவது குழந்தை பெண் என்றால் ஒரே தவணையில் ₹6,000. தமிழ்நாட்டில் இந்தப் பணம் முத்துலட்சுமி ரெட்டி தொகைக்குள் ஏற்கெனவே உள்ளதா என்று செவிலியரிடம் கேளுங்கள்.',
    ),
    benefits: [
      tx(
        'First child: ₹3,000 after registering the pregnancy and at least one ante-natal check-up within 6 months of the last period, then ₹2,000 after the birth is registered and the first round of vaccines.',
        'முதல் குழந்தை: கர்ப்பத்தைப் பதிவு செய்து, கடைசி மாதவிடாய் நாளிலிருந்து 6 மாதத்துக்குள் குறைந்தது ஒரு கர்ப்பப் பரிசோதனை செய்த பின் ₹3,000. பிறப்பைப் பதிவு செய்து முதல் தடுப்பூசி சுற்று முடிந்த பின் ₹2,000.',
      ),
      tx(
        'Second child, if a girl: ₹6,000 in one instalment after birth and immunisation.',
        'இரண்டாவது குழந்தை பெண் என்றால்: பிறப்பு மற்றும் தடுப்பூசிக்குப் பின் ஒரே தவணையில் ₹6,000.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank, docs.ration],
    applyUrl: 'https://pmmvy.wcd.gov.in/',
    whereToGo: tx(
      'The anganwadi or the health facility that registers pregnancies. In Tamil Nadu, start with the village health nurse.',
      'கர்ப்பத்தைப் பதிவு செய்யும் அங்கன்வாடி அல்லது சுகாதார நிலையம். தமிழ்நாட்டில் கிராம சுகாதார செவிலியரிடம் தொடங்குங்கள்.',
    ),
    sourceUrl: 'https://wcd.gov.in/offerings/pradhan-mantri-matru-vandana-yojana',
    sourceLabel: tx(
      'Ministry of Women and Child Development, PMMVY scheme page and frequently asked questions',
      'பெண்கள் மற்றும் குழந்தைகள் மேம்பாட்டு அமைச்சகம், மாத்ரு வந்தனா திட்டப் பக்கம் மற்றும் அடிக்கடி கேட்கப்படும் கேள்விகள்',
    ),
    certainty: 'cited',
    caution: tx(
      'Read this next to the Tamil Nadu maternity scheme. The state payment already includes a central share.',
      'இதைத் தமிழ்நாட்டு மகப்பேறு திட்டத்துடன் சேர்த்துப் படியுங்கள். மாநிலத் தொகையில் மத்திய பங்கு ஏற்கெனவே உள்ளது.',
    ),
  }),
  scheme({
    id: 'jsy',
    name: tx('Janani Suraksha Yojana', 'ஜனனி சுரக்ஷா யோஜனா'),
    category: 'health',
    benefitKind: 'cash',
    government: 'central',
    headline: tx(
      '₹700 in a village or ₹600 in a town for giving birth in a government hospital',
      'அரசு மருத்துவமனையில் பிரசவித்தால் கிராமத்தில் ₹700, நகரத்தில் ₹600',
    ),
    summary: tx(
      'A central scheme that pays a cash incentive to eligible mothers who give birth in a government health institution. In Tamil Nadu it is paid in addition to the state maternity benefit.',
      'அரசு சுகாதார நிறுவனத்தில் பிரசவிக்கும் தகுதியான தாய்மார்களுக்குப் பண ஊக்கத்தொகை தரும் மத்திய திட்டம். தமிழ்நாட்டில் இது மாநில மகப்பேறு உதவிக்குக் கூடுதலாக வழங்கப்படும்.',
    ),
    plain: tx(
      'If the birth is in a government hospital or health centre, an eligible mother gets ₹700 in a rural area or ₹600 in an urban area, soon after delivery or before going home. Tamil Nadu pays this in addition to the Muthulakshmi Reddy maternity benefit. Ask the nurse whether you are eligible.',
      'பிரசவம் அரசு மருத்துவமனை அல்லது சுகாதார நிலையத்தில் நடந்தால், தகுதியான தாய்க்குக் கிராமப் பகுதியில் ₹700, நகரப் பகுதியில் ₹600 கிடைக்கும். பிரசவம் முடிந்தவுடன் அல்லது வீட்டுக்கு அனுப்பும் முன் தரப்படும். தமிழ்நாட்டில் இது முத்துலட்சுமி ரெட்டி மகப்பேறு உதவிக்குக் கூடுதலாக வழங்கப்படும். நீங்கள் தகுதியானவரா என்று செவிலியரிடம் கேளுங்கள்.',
    ),
    benefits: [
      tx(
        '₹700 for a mother in a rural area and ₹600 in an urban area, for a birth in a government health institution, paid right after delivery or before discharge.',
        'அரசு சுகாதார நிறுவனத்தில் பிரசவித்தால், கிராமப் பகுதித் தாய்க்கு ₹700, நகரப் பகுதித் தாய்க்கு ₹600. பிரசவம் முடிந்தவுடன் அல்லது மருத்துவமனையிலிருந்து அனுப்பும் முன் தரப்படும்.',
      ),
      tx(
        'This is in addition to the Dr. Muthulakshmi Reddy Maternity Benefit.',
        'இது டாக்டர் முத்துலட்சுமி ரெட்டி மகப்பேறு உதவிக்குக் கூடுதல்.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank],
    applyUrl: 'https://nhm.gov.in/',
    whereToGo: tx(
      'The nurse at the government hospital or primary health centre where the birth is registered.',
      'பிரசவம் பதிவாகும் அரசு மருத்துவமனை அல்லது ஆரம்ப சுகாதார நிலைய செவிலியர்.',
    ),
    sourceUrl: 'https://cms.tn.gov.in/cms_migrated/document/docfiles/hfw_e_pn_2026_27.pdf',
    sourceLabel: tx(
      'Tamil Nadu Health and Family Welfare Department, Policy Note 2026-27, section 3.8.2',
      'தமிழ்நாடு மக்கள் நல்வாழ்வு மற்றும் குடும்ப நலத் துறை, கொள்கைக் குறிப்பு 2026-27, பிரிவு 3.8.2',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The amounts are from the 2026-27 state policy note. Who counts as eligible is set by the national guidelines, so ask the nurse.',
      'தொகைகள் 2026-27 மாநிலக் கொள்கைக் குறிப்பிலிருந்து. யார் தகுதியானவர் என்பது தேசிய வழிகாட்டுதலில் உள்ளது. அதனால் செவிலியரிடம் கேளுங்கள்.',
    ),
  }),
  scheme({
    id: 'makkalai-thedi',
    name: tx('Makkalai Thedi Maruthuvam', 'மக்களைத் தேடி மருத்துவம்'),
    category: 'health',
    benefitKind: 'service',
    government: 'tamil-nadu',
    headline: tx(
      'A nurse brings blood pressure and diabetes care to the door',
      'இரத்த அழுத்தம் மற்றும் சர்க்கரை நோய் பராமரிப்பை செவிலியர் வீட்டு வாசலுக்குக் கொண்டு வருகிறார்',
    ),
    summary: tx(
      'Tamil Nadu’s doorstep screening and medicine delivery for long-term illness. It is a service, not a cash scheme.',
      'நீண்டகால நோய்க்கான தமிழ்நாட்டின் வாசல் பரிசோதனை மற்றும் மருந்து வழங்கல். இது பணத் திட்டம் அல்ல. ஒரு சேவை.',
    ),
    plain: tx(
      'If someone at home has blood pressure, sugar, or needs physiotherapy, ask the village health nurse about the doorstep visit. You do not file an income form for this.',
      'வீட்டில் ஒருவருக்கு இரத்த அழுத்தம், சர்க்கரை, அல்லது இயன்முறை சிகிச்சை தேவை என்றால் வாசல் வருகை பற்றி கிராம சுகாதார செவிலியரிடம் கேளுங்கள். இதற்கு வருமானப் படிவம் தர வேண்டியதில்லை.',
    ),
    benefits: [
      tx(
        'Screening and follow-up at home for listed long-term conditions, through the public health system.',
        'பட்டியலிலுள்ள நீண்டகார நோய்களுக்கு பொது சுகாதார அமைப்பு வழியாக வீட்டிலேயே பரிசோதனை மற்றும் தொடர் பராமரிப்பு.',
      ),
    ],
    documents: [docs.aadhaar],
    applyUrl: 'https://tnhealth.tn.gov.in/',
    whereToGo: tx(
      'The village or urban health nurse. There is no separate online application.',
      'கிராம அல்லது நகர சுகாதார செவிலியர். தனி இணைய விண்ணப்பம் இல்லை.',
    ),
    sourceUrl: 'https://tnhealth.tn.gov.in/',
    sourceLabel: tx(
      'Tamil Nadu Directorate of Public Health',
      'தமிழ்நாடு பொது சுகாதார இயக்ககம்',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'Who is visited depends on the local line list. This app cannot see that list.',
      'யாரைச் சந்திப்பார்கள் என்பது உள்ளூர் பட்டியலைப் பொறுத்தது. அந்தப் பட்டியல் இந்தச் செயலிக்குத் தெரியாது.',
    ),
  }),
];
