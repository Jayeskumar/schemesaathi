import { docs } from '../docs';
import { scheme } from '../scheme';
import { tx } from '../text';

const pensionSource = 'https://cms.tn.gov.in/cms_migrated/document/docfiles/revenue_e_pn_2026_27.pdf';

export const workSchemes = [
  scheme({
    id: 'pm-kisan',
    name: tx('PM-KISAN', 'பி.எம். கிசான்'),
    category: 'farmer',
    benefitKind: 'cash',
    government: 'central',
    headline: tx('₹6,000 a year, in three payments of ₹2,000', 'ஆண்டுக்கு ₹6,000. மூன்று தவணைகளில் தலா ₹2,000'),
    summary: tx(
      'Income support for a landholding farmer family, paid to the bank account, subject to the exclusions in the revised guidelines.',
      'நிலம் வைத்திருக்கும் விவசாயக் குடும்பத்துக்கு வங்கிக் கணக்கில் வருமான உதவி. திருத்திய வழிகாட்டுதலின் விலக்குகளுக்கு உட்பட்டது.',
    ),
    plain: tx(
      'If your family has cultivable land in your name in the land records, ₹6,000 a year can come in three transfers of ₹2,000. The revised guidelines do not keep the old two-hectare cap. Families that paid income tax, and government employees other than Group D, are left out. Check the name on the land record before you travel.',
      'நிலப் பதிவில் உங்கள் குடும்பப் பெயரில் விவசாய நிலம் இருந்தால், ஆண்டுக்கு ₹6,000 மூன்று தவணைகளாகத் தலா ₹2,000 வரலாம். திருத்திய வழிகாட்டுதல் பழைய இரண்டு ஹெக்டேர் உச்சவரம்பை வைத்திருக்கவில்லை. வருமான வரி செலுத்திய குடும்பங்கள், மற்றும் டி குழு தவிர்த்த அரசு ஊழியர்கள், விலக்கு. பயணத்துக்கு முன் நிலப் பதிவில் பெயரைப் பாருங்கள்.',
    ),
    benefits: [
      tx(
        '₹6,000 per year in three instalments of ₹2,000, under the revised operational guidelines of 29 March 2020.',
        '29 மார்ச் 2020 திருத்திய செயல்பாட்டு வழிகாட்டுதலின்படி ஆண்டுக்கு ₹6,000, தலா ₹2,000 மூன்று தவணைகளில்.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank, docs.land],
    applyUrl: 'https://pmkisan.gov.in/',
    whereToGo: tx(
      'The village administrative officer and the PM-KISAN portal. The name has to match the land record.',
      'கிராம நிர்வாக அலுவலர் மற்றும் பி.எம். கிசான் இணையதளம். பெயர் நிலப் பதிவுடன் பொருந்த வேண்டும்.',
    ),
    sourceUrl: 'https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf',
    sourceLabel: tx(
      'PM-KISAN revised operational guidelines, 29 March 2020',
      'பி.எம். கிசான் திருத்திய செயல்பாட்டு வழிகாட்டுதல், 29 மார்ச் 2020',
    ),
    certainty: 'cited',
    caution: tx(
      'An older FAQ still says the benefit is only for holdings up to 2 hectares. The revised guidelines are the ones this app follows: all landholding farmer families, with the exclusions.',
      'பழைய கேள்வி-பதில் ஒன்று இன்னும் 2 ஹெக்டேர் வரை மட்டும் என்று சொல்கிறது. இந்தச் செயலி பின்பற்றுவது திருத்திய வழிகாட்டுதல்: விலக்குகளுடன், நிலம் வைத்திருக்கும் அனைத்து விவசாயக் குடும்பங்களும்.',
    ),
  }),
  scheme({
    id: 'pmfby',
    name: tx('Pradhan Mantri Fasal Bima Yojana', 'பிரதான் மந்திரி பசல் பீமா யோஜனா'),
    category: 'farmer',
    benefitKind: 'insurance',
    government: 'central',
    headline: tx(
      'Crop insurance. You pay a small share of the premium.',
      'பயிர்க் காப்பீடு. முனைமத்தில் ஒரு சிறு பங்கை நீங்கள் செலுத்துவீர்கள்.',
    ),
    summary: tx(
      'Insurance for notified crops in a notified season. It pays for crop loss. It is not a cash grant.',
      'அறிவிக்கப்பட்ட பருவத்தில் அறிவிக்கப்பட்ட பயிர்களுக்கான காப்பீடு. பயிர் இழப்புக்குப் பணம் தரும். இது பண மானியம் அல்ல.',
    ),
    plain: tx(
      'If you grow a crop the state has notified this season, you can insure it. The national guideline premium share is 2% for kharif, 1.5% for rabi, and 5% for commercial and horticulture crops. Tamil Nadu joins season by season. Ask the agriculture office whether your crop is notified now.',
      'இந்தப் பருவத்தில் மாநிலம் அறிவித்த பயிரை நீங்கள் விளைவித்தால் அதைக் காப்பீடு செய்யலாம். தேசிய வழிகாட்டுதலின் முனைமப் பங்கு காரிஃபுக்கு 2%, ரபிக்கு 1.5%, வணிக மற்றும் தோட்டக்கலைப் பயிர்களுக்கு 5%. தமிழ்நாடு பருவந்தோறும் சேரும். உங்கள் பயிர் இப்போது அறிவிக்கப்பட்டுள்ளதா என்று வேளாண் அலுவலகத்தில் கேளுங்கள்.',
    ),
    benefits: [
      tx(
        'Compensation for notified losses, after you enrol and pay the farmer’s share of the premium.',
        'நீங்கள் சேர்ந்து முனைமத்தின் விவசாயிப் பங்கைச் செலுத்திய பின், அறிவிக்கப்பட்ட இழப்புக்கு இழப்பீடு.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank, docs.land],
    applyUrl: 'https://pmfby.gov.in/',
    whereToGo: tx(
      'The agriculture department, a common service centre, or your bank, during the enrolment window.',
      'பதிவு சாளரம் திறந்திருக்கும் போது வேளாண் துறை, பொதுச் சேவை மையம், அல்லது உங்கள் வங்கி.',
    ),
    sourceUrl: 'https://pmfby.gov.in/',
    sourceLabel: tx(
      'PM Fasal Bima Yojana portal. Premium shares are the national guideline rates.',
      'பிரதான் மந்திரி பசல் பீமா இணையதளம். முனைமப் பங்குகள் தேசிய வழிகாட்டுதல் விகிதங்கள்.',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'Whether Tamil Nadu has notified your crop this season is not something a standing dataset can know. Check the portal before you pay a premium.',
      'இந்தப் பருவத்தில் தமிழ்நாடு உங்கள் பயிரை அறிவித்துள்ளதா என்பதை நிலையான தரவால் சொல்ல முடியாது. முனைமம் செலுத்தும் முன் இணையதளத்தைப் பாருங்கள்.',
    ),
  }),
  scheme({
    id: 'mgnrega',
    name: tx(
      'VB-G RAM G rural job guarantee (replaced MGNREGA)',
      'வி.பி.-ஜி ராம் ஜி ஊரக வேலை உறுதித் திட்டம் (முன்பு 100 நாள் வேலைத் திட்டம்)',
    ),
    category: 'livelihood',
    benefitKind: 'wage',
    government: 'central',
    headline: tx(
      'Up to 125 days of wage work a year for a rural household',
      'ஒரு ஊரகக் குடும்பத்துக்கு ஆண்டுக்கு 125 நாள் வரை கூலி வேலை',
    ),
    summary: tx(
      'From 1 July 2026 this law replaced MGNREGA in Tamil Nadu. It guarantees wage work to rural households that ask for it. The daily wage is notified separately.',
      '1 ஜூலை 2026 முதல் தமிழ்நாட்டில் இந்தச் சட்டம் மகாத்மா காந்தி ஊரக வேலை உறுதித் திட்டத்துக்குப் பதிலாக வந்தது. வேலை கேட்கும் ஊரகக் குடும்பங்களுக்குக் கூலி வேலையை உறுதி செய்கிறது. நாள் கூலி தனியாக அறிவிக்கப்படும்.',
    ),
    plain: tx(
      'If you live in a village, the panchayat can give your household a job card. You can then ask for work. The new law speaks of 125 days a year, up from 100. No work is taken up during notified peak farm seasons, up to 60 days a year. This app does not print this year’s Tamil Nadu wage, because a wrong wage is a real harm. Read it on the panchayat notice board or the official portal.',
      'நீங்கள் கிராமத்தில் வாழ்ந்தால் ஊராட்சி உங்கள் குடும்பத்துக்கு வேலை அட்டை தரலாம். பிறகு வேலை கேட்கலாம். புதிய சட்டம் ஆண்டுக்கு 125 நாட்களைச் சொல்கிறது. முன்பு இது 100 நாள். அறிவிக்கப்பட்ட விவசாய உச்சப் பருவங்களில், ஆண்டுக்கு 60 நாள் வரை, வேலை எடுக்கப்படாது. தவறான கூலி உண்மையான தீங்கு என்பதால் இந்த ஆண்டு தமிழ்நாட்டுக் கூலியை இந்தச் செயலி எழுதவில்லை. அதை ஊராட்சி அறிவிப்புப் பலகையில் அல்லது அதிகாரப்பூர்வ இணையதளத்தில் படியுங்கள்.',
    ),
    benefits: [
      tx(
        'Up to 125 days of unskilled manual work per rural household in each financial year, at the notified wage. The Tamil Nadu 2026-27 rural development policy note says the scheme started in the state on 1 July 2026.',
        'ஒவ்வொரு நிதியாண்டும் ஒரு ஊரகக் குடும்பத்துக்கு 125 நாள் வரை பயிற்சி தேவையில்லாத உடல் உழைப்பு, அறிவிக்கப்பட்ட கூலியில். இத்திட்டம் 1 ஜூலை 2026 அன்று மாநிலத்தில் தொடங்கியது என்று தமிழ்நாடு 2026-27 ஊரக வளர்ச்சிக் கொள்கைக் குறிப்பு சொல்கிறது.',
      ),
      tx(
        'If work is not given after you ask, an unemployment allowance is payable. The government notifies up to 60 days a year in peak sowing and harvest seasons when no work is taken up.',
        'வேலை கேட்ட பின் தரப்படவில்லை என்றால் வேலையில்லாப் படி வழங்கப்பட வேண்டும். விதைப்பு, அறுவடை உச்சப் பருவங்களில் ஆண்டுக்கு 60 நாள் வரை வேலை எடுக்கப்படாது என்று அரசு அறிவிக்கும்.',
      ),
    ],
    documents: [docs.aadhaar, docs.ration, docs.bank, docs.photo, docs.jobCard],
    applyUrl: 'https://vbgramg.dord.gov.in/',
    whereToGo: tx(
      'The gram panchayat. Ask for a job card, then submit a written application for work and keep the receipt.',
      'கிராம ஊராட்சி. வேலை அட்டை கேளுங்கள். பிறகு வேலைக்கு எழுத்து விண்ணப்பம் கொடுத்து, ரசீதை வைத்திருங்கள்.',
    ),
    sourceUrl: 'https://cms.tn.gov.in/cms_migrated/document/docfiles/rd_e_pn_2026_27.pdf',
    sourceLabel: tx(
      'Tamil Nadu Rural Development and Panchayat Raj Department, Policy Note 2026-27, sections 4.3 and 5.8 (VB-G RAM G)',
      'தமிழ்நாடு ஊரக வளர்ச்சி மற்றும் ஊராட்சித் துறை, கொள்கைக் குறிப்பு 2026-27, பிரிவுகள் 4.3, 5.8 (வி.பி.-ஜி ராம் ஜி)',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The 125-day guarantee is in the new Act, in force from 1 July 2026. The rupee wage is omitted here until you read the current notification.',
      '125 நாள் உறுதி 1 ஜூலை 2026 முதல் நடைமுறையிலுள்ள புதிய சட்டத்தில் உள்ளது. நடப்பு அறிவிப்பை நீங்கள் படிக்கும் வரை ரூபாய் கூலி இங்கே விடப்பட்டுள்ளது.',
    ),
  }),
  scheme({
    id: 'cmupt',
    name: tx(
      'Chief Minister’s Uzhavar Pathukappu Thittam',
      'முதலமைச்சரின் உழவர் பாதுகாப்புத் திட்டம்',
    ),
    category: 'farmer',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx(
      'Registration for farm workers, with pension, accident relief, and education help',
      'விவசாயத் தொழிலாளர் பதிவு. ஓய்வூதியம், விபத்து உதவி, கல்வி உதவி',
    ),
    summary: tx(
      'Tamil Nadu’s social security for agricultural labourers, allied workers, and small or marginal farmers who farm themselves.',
      'விவசாயத் தொழிலாளர்கள், இணைத் தொழிலாளர்கள், மற்றும் தாங்களே உழும் சிறு அல்லது குறு விவசாயிகளுக்கான தமிழ்நாட்டுச் சமூகப் பாதுகாப்பு.',
    ),
    plain: tx(
      'If you work on the land, register with the village administrative officer between 18 and 65. The scheme can pay ₹1,200 a month in old age, a large accident amount if a member dies, and education help for a child. The old-age ₹1,200 is the same social security pension, not a second one.',
      'நீங்கள் நிலத்தில் உழைத்தால், 18 முதல் 65 வயசுக்குள் கிராம நிர்வாக அலுவலரிடம் பதிவு செய்யுங்கள். முதுமையில் மாதம் ₹1,200, உறுப்பினர் இறந்தால் ஒரு பெரிய விபத்துத் தொகை, பிள்ளைக்குக் கல்வி உதவி இத்திட்டம் தரலாம். முதுமை ₹1,200 அதே சமூகப் பாதுகாப்பு ஓய்வூதியம். இரண்டாவது அல்ல.',
    ),
    benefits: [
      tx(
        'Members: agricultural labourers and allied workers, and small or marginal farmers who own up to 2.5 acres of wetland or 5 acres of dry land and farm it themselves. Cultivating tenants are included. Main members are registered from 18 to 65.',
        'உறுப்பினர்கள்: விவசாயத் தொழிலாளர்கள் மற்றும் இணைத் தொழிலாளர்கள், மற்றும் 2.5 ஏக்கர் நன்செய் அல்லது 5 ஏக்கர் புன்செய் வரை வைத்துத் தாங்களே உழும் சிறு அல்லது குறு விவசாயிகள். குத்தகை உழுவோரும் அடங்குவர். முதன்மை உறுப்பினர் 18 முதல் 65 வரை பதிவாவர்.',
      ),
      tx('Old-age pension: ₹1,200 a month.', 'முதியோர் ஓய்வூதியம்: மாதம் ₹1,200.'),
      tx(
        'Accident relief: ₹1,00,000 for a farmer’s death, and ₹2,00,000 for a landless agricultural labourer’s death. Injury amounts are lower and depend on the injury. Natural-death assistance is ₹20,000, or ₹30,000 for a landless agricultural labourer.',
        'விபத்து உதவி: விவசாயி இறப்புக்கு ₹1,00,000. நிலமற்ற விவசாயத் தொழிலாளர் இறப்புக்கு ₹2,00,000. காயத் தொகை குறைவு. காயத்தைப் பொறுத்தது. இயற்கை இறப்பு உதவி ₹20,000. நிலமற்ற விவசாயத் தொழிலாளருக்கு ₹30,000.',
      ),
      tx(
        'Education assistance for a dependent, from ₹1,250 to ₹6,750 a year depending on the course. Marriage assistance of ₹8,000 for a son and ₹10,000 for a daughter is also listed.',
        'சார்ந்திருப்பவருக்குப் பாடத்தைப் பொறுத்து ஆண்டுக்கு ₹1,250 முதல் ₹6,750 வரை கல்வி உதவி. மகன் திருமணத்துக்கு ₹8,000, மகள் திருமணத்துக்கு ₹10,000 என்றும் பட்டியலில் உள்ளது.',
      ),
    ],
    documents: [docs.aadhaar, docs.age, docs.bank, docs.ration, docs.land],
    applyUrl: 'https://www.cra.tn.gov.in/online_sssp_t.php',
    whereToGo: tx(
      'The village administrative officer or the taluk office. Ask to be registered as a member, not only for the pension.',
      'கிராம நிர்வாக அலுவலர் அல்லது வட்டாட்சியர் அலுவலகம். ஓய்வூதியம் மட்டும் அல்ல. உறுப்பினராகப் பதிவு செய்யக் கேளுங்கள்.',
    ),
    sourceUrl: pensionSource,
    sourceLabel: tx(
      'Policy Note 2026-27, section 2.18, Chief Minister’s Uzhavar Pathukappu Thittam',
      'கொள்கைக் குறிப்பு 2026-27, பிரிவு 2.18, முதலமைச்சரின் உழவர் பாதுகாப்புத் திட்டம்',
    ),
    certainty: 'cited',
    caution: tx(
      'The ₹1,200 pension is one social security pension. If you already see a widow or disability pension on this page, do not add ₹1,200 on top.',
      '₹1,200 ஓய்வூதியம் ஒரு சமூகப் பாதுகாப்பு ஓய்வூதியம். இந்தப் பக்கத்தில் விதவை அல்லது மாற்றுத்திறன் ஓய்வூதியம் ஏற்கெனவே தெரிந்தால் அதன் மேல் ₹1,200ஐக் கூட்ட வேண்டாம்.',
    ),
  }),
  scheme({
    id: 'pmay-g',
    name: tx('Pradhan Mantri Awas Yojana – Gramin', 'பிரதான் மந்திரி ஆவாஸ் யோஜனா – கிராமம்'),
    category: 'housing',
    benefitKind: 'housing',
    government: 'central',
    headline: tx(
      '₹1.20 lakh to build a house in the plains, if your name is on the list',
      'உங்கள் பெயர் பட்டியலில் இருந்தால் சமவெளியில் வீடு கட்ட ₹1.20 இலட்சம்',
    ),
    summary: tx(
      'A house-building grant for rural families who are houseless or who live in a kutcha house, and whose name is on the permanent wait list.',
      'வீடில்லாத அல்லது குடிசை வீட்டில் வாழும், நிரந்தரக் காத்திருப்புப் பட்டியலில் பெயர் உள்ள ஊரகக் குடும்பங்களுக்கான வீடு கட்டும் உதவி.',
    ),
    plain: tx(
      'You cannot walk into an office and demand this house. The gram panchayat list decides. If your name is there, the assistance in the plains is ₹1.20 lakh. Ask the panchayat secretary to show you the list. Pay nobody to “add your name”.',
      'ஒரு அலுவலகத்துக்குள் நடந்து சென்று இந்த வீட்டைக் கேட்க முடியாது. கிராம ஊராட்சிப் பட்டியல் தீர்மானிக்கும். உங்கள் பெயர் அங்கே இருந்தால் சமவெளி உதவி ₹1.20 இலட்சம். பட்டியலைக் காட்ட ஊராட்சிச் செயலாளரிடம் கேளுங்கள். “பெயரைச் சேர்க்க” யாருக்கும் பணம் கொடுக்க வேண்டாம்.',
    ),
    benefits: [
      tx(
        'Financial assistance of ₹1.20 lakh in plain areas and ₹1.30 lakh in hilly and difficult areas, for a house of at least 25 square metres, for households on the priority list.',
        'முன்னுரிமைப் பட்டியலிலுள்ள குடும்பங்களுக்கு, குறைந்தது 25 சதுர மீட்டர் வீட்டுக்கு, சமவெளியில் ₹1.20 இலட்சம், மலை மற்றும் கடினப் பகுதிகளில் ₹1.30 இலட்சம் நிதி உதவி.',
      ),
    ],
    documents: [docs.aadhaar, docs.ration, docs.bank, docs.land],
    applyUrl: 'https://pmayg.dord.gov.in/',
    whereToGo: tx(
      'The gram panchayat secretary, to see whether your household is on the Awaas list. The portal can show a sanctioned name. It cannot put a new name on the list by itself.',
      'உங்கள் குடும்பம் ஆவாஸ் பட்டியலில் உள்ளதா என்று பார்க்க கிராம ஊராட்சிச் செயலாளர். இணையதளம் அனுமதிக்கப்பட்ட பெயரைக் காட்டலாம். புதிய பெயரைத் தானே சேர்க்காது.',
    ),
    sourceUrl: 'https://www.dord.gov.in/offerings/schemes-and-services/details/pradhan-mantri-awaas-yojana-gramin-pmay-g-gM3cTNtQWa',
    sourceLabel: tx(
      'Ministry of Rural Development, PMAY-G scheme page',
      'ஊரக வளர்ச்சி அமைச்சகம், பி.எம்.ஏ.ஒய்-ஜி திட்டப் பக்கம்',
    ),
    certainty: 'cited',
    caution: tx(
      'In the Nilgiris, ask whether the higher difficult-area amount applies. Everywhere else in Tamil Nadu, the plain-area figure is the one to check.',
      'நீலகிரியில் அதிக கடினப் பகுதித் தொகை பொருந்துமா என்று கேளுங்கள். தமிழ்நாட்டின் மற்ற இடங்களில் சமவெளித் தொகையையே சரிபாருங்கள்.',
    ),
  }),
  scheme({
    id: 'ujjwala',
    name: tx('Pradhan Mantri Ujjwala Yojana', 'பிரதான் மந்திரி உஜ்ஜ்வலா யோஜனா'),
    category: 'women',
    benefitKind: 'cash',
    government: 'central',
    headline: tx(
      'A deposit-free LPG connection, with a free first refill and stove, for an adult woman',
      'வயது வந்த பெண்ணுக்கு வைப்பு இல்லாத எல்பிஜி இணைப்பு, இலவச முதல் நிரப்பு மற்றும் அடுப்புடன்',
    ),
    summary: tx(
      'A cooking-gas connection in a woman’s name for a poor household that does not already have one.',
      'ஏற்கெனவே இணைப்பு இல்லாத ஏழைக் குடும்பத்தில் பெண்ணின் பெயரில் சமையல் எரிவாயு இணைப்பு.',
    ),
    plain: tx(
      'If the family has no gas connection, an adult woman can ask the gas agency for an Ujjwala connection. The connection comes with a free first refill and a free stove. Later refills are paid for. Do not pay a person outside the agency to “arrange” it.',
      'குடும்பத்திடம் எரிவாயு இணைப்பு இல்லை என்றால், வயது வந்த பெண் எரிவாயு நிறுவனத்தில் உஜ்ஜ்வலா இணைப்பு கேட்கலாம். இணைப்புடன் முதல் நிரப்பும் அடுப்பும் இலவசம். அதற்குப் பிறகு நிரப்புகளுக்குப் பணம் கட்ட வேண்டும். அதை “ஏற்பாடு செய்ய” நிறுவனத்துக்கு வெளியே ஒருவரிடம் பணம் கொடுக்க வேண்டாம்.',
    ),
    benefits: [
      tx(
        'A deposit-free LPG connection issued in the name of an adult woman from an eligible household.',
        'தகுதியான குடும்பத்தின் வயது வந்த பெண்ணின் பெயரில் வைப்பு இல்லாத எல்பிஜி இணைப்பு.',
      ),
      tx(
        'The first LPG refill and a stove (hotplate), both free, given with the connection by the oil companies.',
        'இணைப்புடன் எண்ணெய் நிறுவனங்கள் தரும் முதல் எல்பிஜி நிரப்பும் அடுப்பும் (ஹாட்பிளேட்), இரண்டும் இலவசம்.',
      ),
    ],
    documents: [docs.aadhaar, docs.ration, docs.bank, docs.photo, docs.residence],
    applyUrl: 'https://www.pmuy.gov.in/',
    whereToGo: tx(
      'The LPG distributor that covers your village. Take Aadhaar and the ration card.',
      'உங்கள் கிராமத்தை உள்ளடக்கும் எல்பிஜி விநியோகஸ்தர். ஆதார் மற்றும் குடும்ப அட்டையை எடுத்துச் செல்லுங்கள்.',
    ),
    sourceUrl: 'https://www.pmuy.gov.in/',
    sourceLabel: tx('Pradhan Mantri Ujjwala Yojana portal', 'பிரதான் மந்திரி உஜ்ஜ்வலா யோஜனா இணையதளம்'),
    certainty: 'partial',
    uncertainty: tx(
      'Refill subsidies after the first refill have changed over the years. This card does not promise a subsidy on later refills.',
      'முதல் நிரப்புக்குப் பிந்தைய நிரப்பு மானியங்கள் ஆண்டுகளாக மாறியுள்ளன. பிந்தைய நிரப்புகளுக்கு மானியத்தை இந்த அட்டை வாக்குறுதி அளிக்கவில்லை.',
    ),
  }),
  scheme({
    id: 'pmsby',
    name: tx('Pradhan Mantri Suraksha Bima Yojana', 'பிரதான் மந்திரி சுரக்ஷா பீமா யோஜனா'),
    category: 'livelihood',
    benefitKind: 'insurance',
    government: 'central',
    headline: tx(
      'Accident insurance from age 18 to 70, for a small yearly premium',
      '18 முதல் 70 வயது வரை விபத்துக் காப்பீடு. சிறிய ஆண்டு முனைமம்',
    ),
    summary: tx(
      'A bank-linked accident policy. You pay the premium. It is not a grant.',
      'வங்கியுடன் இணைந்த விபத்துக் காப்பீடு. முனைமத்தை நீங்கள் செலுத்துவீர்கள். இது மானியம் அல்ல.',
    ),
    plain: tx(
      'If you have a bank account and you are between 18 and 70, ask the bank about accident insurance. The cover people know is ₹2 lakh for accidental death. The premium is small and is printed on jansuraksha.gov.in. Look at that page before you agree, because this review could not read the number off the live page.',
      'உங்களிடம் வங்கிக் கணக்கு இருந்து, வயது 18 முதல் 70 வரை இருந்தால், விபத்துக் காப்பீடு பற்றி வங்கியில் கேளுங்கள். மக்கள் அறிந்த காப்பீடு விபத்து இறப்புக்கு ₹2 இலட்சம். முனைமம் சிறியது. அது jansuraksha.gov.in இல் அச்சிடப்பட்டுள்ளது. ஒப்புக்கொள்வதற்கு முன் அந்தப் பக்கத்தைப் பாருங்கள். இந்த மதிப்பாய்வால் நடப்புப் பக்கத்திலிருந்து அந்த எண்ணைப் படிக்க முடியவில்லை.',
    ),
    benefits: [
      tx(
        'Accident cover for death and disability, for a person aged 18 to 70 with a bank account. The premium is paid by the account holder.',
        'வங்கிக் கணக்குள்ள 18 முதல் 70 வயதுள்ள ஒருவருக்கு இறப்பு மற்றும் ஊனத்துக்கான விபத்துக் காப்பீடு. முனைமத்தைக் கணக்கு வைத்திருப்பவர் செலுத்துகிறார்.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank],
    applyUrl: 'https://www.jansuraksha.gov.in/',
    whereToGo: tx('Your bank branch. The premium is debited from the account.', 'உங்கள் வங்கிக் கிளை. முனைமம் கணக்கிலிருந்து எடுக்கப்படும்.'),
    sourceUrl: 'https://www.jansuraksha.gov.in/',
    sourceLabel: tx(
      'Jan Suraksha portal. Confirm the premium and the cover on the day you enrol.',
      'ஜன் சுரக்ஷா இணையதளம். சேரும் நாளில் முனைமத்தையும் காப்பீட்டையும் உறுதி செய்யுங்கள்.',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The live portal page reviewed on 8 December 2026 did not expose the premium as text. Do not enrol on a remembered number.',
      '8 டிசம்பர் 2026 அன்று பார்த்த நடப்பு இணையப் பக்கம் முனைமத்தை உரையாகக் காட்டவில்லை. நினைவில் உள்ள எண்ணில் சேர வேண்டாம்.',
    ),
  }),
  scheme({
    id: 'pmjjby',
    name: tx('Pradhan Mantri Jeevan Jyoti Bima Yojana', 'பிரதான் மந்திரி ஜீவன் ஜோதி பீமா யோஜனா'),
    category: 'livelihood',
    benefitKind: 'insurance',
    government: 'central',
    headline: tx(
      'Life cover from age 18 to 50, for a yearly premium',
      '18 முதல் 50 வயது வரை ஆயுள் காப்பீடு. ஆண்டு முனைமம்',
    ),
    summary: tx(
      'A bank-linked life policy. The known cover is ₹2 lakh. You pay the premium each year.',
      'வங்கியுடன் இணைந்த ஆயுள் காப்பீடு. அறியப்பட்ட காப்பீடு ₹2 இலட்சம். ஒவ்வொரு ஆண்டும் முனைமம் செலுத்துவீர்கள்.',
    ),
    plain: tx(
      'Between 18 and 50, with a bank account, you can ask the bank for this life cover. It pays the family if you die. It is insurance you buy, not money the government gives you for living costs. Read the premium on the Jan Suraksha page first.',
      '18 முதல் 50 வயசுக்குள், வங்கிக் கணக்குடன், இந்த ஆயுள் காப்பீட்டை வங்கியில் கேட்கலாம். நீங்கள் இறந்தால் குடும்பத்துக்குப் பணம் தரும். வாழ்க்கைச் செலவுக்கு அரசு தரும் பணம் அல்ல. நீங்கள் வாங்கும் காப்பீடு. முதலில் ஜன் சுரக்ஷா பக்கத்தில் முனைமத்தைப் படியுங்கள்.',
    ),
    benefits: [
      tx(
        'Life cover for a person aged 18 to 50 with a savings account. Cover continues later only as the scheme rules allow, after you joined in that age range.',
        'சேமிப்புக் கணக்குள்ள 18 முதல் 50 வயதுள்ள ஒருவருக்கு ஆயுள் காப்பீடு. அந்த வயதுக்குள் சேர்ந்த பின், திட்ட விதி அனுமதிக்கும் வரை காப்பீடு தொடரும்.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank],
    applyUrl: 'https://www.jansuraksha.gov.in/',
    whereToGo: tx('Your bank branch.', 'உங்கள் வங்கிக் கிளை.'),
    sourceUrl: 'https://www.jansuraksha.gov.in/',
    sourceLabel: tx('Jan Suraksha portal', 'ஜன் சுரக்ஷா இணையதளம்'),
    certainty: 'partial',
    uncertainty: tx(
      'Confirm the premium and the ₹2 lakh cover on the portal the day you sign. The figure is the long-published cover, and the premium has been revised before.',
      'கையெழுத்திடும் நாளில் முனைமத்தையும் ₹2 இலட்சக் காப்பீட்டையும் இணையதளத்தில் உறுதி செய்யுங்கள். எண் நீண்டகாலமாக வெளியிடப்பட்ட காப்பீடு. முனைமம் முன்பு திருத்தப்பட்டது.',
    ),
  }),
  scheme({
    id: 'apy',
    name: tx('Atal Pension Yojana', 'அடல் ஓய்வூதிய யோஜனா'),
    category: 'pension',
    benefitKind: 'savings',
    government: 'central',
    headline: tx(
      'A pension from age 60 that you contribute for, between 18 and 40',
      '18 முதல் 40 வயசுக்குள் நீங்கள் பங்களிக்கும், 60 வயதில் தொடங்கும் ஓய்வூதியம்',
    ),
    summary: tx(
      'A contributory pension for workers in the unorganised sector who do not pay income tax. The pension you choose can be ₹1,000 to ₹5,000 a month.',
      'வருமான வரி செலுத்தாத முறைசாராத் தொழிலாளர்களுக்கான பங்களிப்பு ஓய்வூதியம். நீங்கள் தேர்ந்தெடுக்கும் ஓய்வூதியம் மாதம் ₹1,000 முதல் ₹5,000 வரை இருக்கலாம்.',
    ),
    plain: tx(
      'This is not free money. You pay a monthly amount, and from age 60 you receive the pension you chose. You must join between 18 and 40. The monthly payment depends on your age and on the pension you pick. Ask the bank to print the table. Do not guess it.',
      'இது இலவசப் பணம் அல்ல. நீங்கள் மாதந்தோறும் ஒரு தொகையைச் செலுத்துவீர்கள். 60 வயதிலிருந்து நீங்கள் தேர்ந்தெடுத்த ஓய்வூதியம் வரும். 18 முதல் 40 வயசுக்குள் சேர வேண்டும். மாதக் கட்டணம் உங்கள் வயதையும் நீங்கள் தேர்ந்தெடுக்கும் ஓய்வூதியத்தையும் பொறுத்தது. அட்டவணையை அச்சிட்டுத் தர வங்கியிடம் கேளுங்கள். ஊகிக்க வேண்டாம்.',
    ),
    benefits: [
      tx(
        'A guaranteed monthly pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000, or ₹5,000 from age 60, against your contributions.',
        'உங்கள் பங்களிப்புக்கு எதிராக 60 வயதிலிருந்து மாதம் ₹1,000, ₹2,000, ₹3,000, ₹4,000, அல்லது ₹5,000 உறுதி ஓய்வூதியம்.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank],
    applyUrl: 'https://www.npscra.proteantech.in/',
    whereToGo: tx(
      'A bank branch or India Post. Ask for the contribution chart for your age.',
      'வங்கிக் கிளை அல்லது இந்திய அஞ்சல். உங்கள் வயதுக்கான பங்களிப்பு அட்டவணையைக் கேளுங்கள்.',
    ),
    sourceUrl: 'https://www.npscra.proteantech.in/',
    sourceLabel: tx(
      'National Pension System / Atal Pension Yojana',
      'தேசிய ஓய்வூதிய அமைப்பு / அடல் ஓய்வூதிய யோஜனா',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The contribution for each age is a table, and this app does not reproduce it. The bank chart is the source.',
      'ஒவ்வொரு வயதுக்கான பங்களிப்பு ஒரு அட்டவணை. இந்தச் செயலி அதை நகலெடுக்கவில்லை. வங்கி அட்டவணையே மூலம்.',
    ),
  }),
  scheme({
    id: 'pm-vishwakarma',
    name: tx('PM Vishwakarma', 'பி.எம். விஸ்வகர்மா'),
    category: 'livelihood',
    benefitKind: 'cash',
    government: 'central',
    headline: tx(
      'Recognition, training, a ₹15,000 toolkit grant, and a loan at 5%',
      'அங்கீகாரம், பயிற்சி, ₹15,000 கருவி மானியம், மற்றும் 5% கடன்',
    ),
    summary: tx(
      'Support for an artisan in one of 18 traditional trades, working with their hands in the unorganised sector.',
      '18 பாரம்பரியத் தொழில்களில் ஒன்றில், முறைசாராத் துறையில் கையால் உழைக்கும் கலைஞருக்கு உதவி.',
    ),
    plain: tx(
      'If you are a carpenter, potter, tailor, goldsmith, mason, or another trade on the official list, and you are 18 or older, you can register. The scheme can give a certificate, a training stipend of ₹500 a day, a ₹15,000 grant for tools, and a loan you must repay. The loan is not a gift. One person in the family. Government employees and their families are not included.',
      'நீங்கள் தச்சர், குயவர், தையல்காரர், பொற்கொல்லர், கொத்தனார், அல்லது அதிகாரப்பூர்வப் பட்டியலிலுள்ள வேறு தொழில் செய்பவர், 18 வயது நிரம்பியவர் என்றால் பதிவு செய்யலாம். திட்டம் சான்று, நாளொன்றுக்கு ₹500 பயிற்சி உதவித்தொகை, கருவிகளுக்கு ₹15,000 மானியம், மற்றும் நீங்கள் திருப்பிச் செலுத்த வேண்டிய கடன் தரலாம். கடன் பரிசு அல்ல. குடும்பத்தில் ஒருவர். அரசு ஊழியர்களும் அவர்களது குடும்பங்களும் சேர மாட்டார்கள்.',
    ),
    benefits: [
      tx('A certificate and an identity card.', 'ஒரு சான்று மற்றும் அடையாள அட்டை.'),
      tx(
        'Basic training of 5 to 7 days and an optional advanced training of 15 days, with a stipend of ₹500 a day.',
        '5 முதல் 7 நாள் அடிப்படைப் பயிற்சி மற்றும் விரும்பினால் 15 நாள் மேம்பட்ட பயிற்சி. நாளொன்றுக்கு ₹500 உதவித்தொகை.',
      ),
      tx('A toolkit incentive of ₹15,000.', 'கருவி ஊக்கத்தொகை ₹15,000.'),
      tx(
        'A collateral-free loan: up to ₹1 lakh first, then up to ₹2 lakh if the first loan is in good standing. You pay 5% interest.',
        'பிணை இல்லாத கடன்: முதலில் ₹1 இலட்சம் வரை. முதல் கடன் நன்றாக இருந்தால் பிறகு ₹2 இலட்சம் வரை. நீங்கள் 5% வட்டி செலுத்துவீர்கள்.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank, docs.ration, docs.photo],
    applyUrl: 'https://pmvishwakarma.gov.in/',
    whereToGo: tx(
      'The PM Vishwakarma portal, or a common service centre that will register you without an extra “service charge”.',
      'பி.எம். விஸ்வகர்மா இணையதளம், அல்லது கூடுதல் “சேவைக் கட்டணம்” இல்லாமல் பதிவு செய்யும் பொதுச் சேவை மையம்.',
    ),
    sourceUrl: 'https://pmvishwakarma.gov.in/Home/HowToRegister',
    sourceLabel: tx(
      'PM Vishwakarma, official how-to-register page',
      'பி.எம். விஸ்வகர்மா, அதிகாரப்பூர்வப் பதிவு வழிமுறைப் பக்கம்',
    ),
    certainty: 'cited',
    caution: tx(
      'Your trade has to be one of the 18. A loan under PMEGP, PM SVANidhi, or MUDRA in the last five years can block you. The loan must be repaid.',
      'உங்கள் தொழில் 18ல் ஒன்றாக இருக்க வேண்டும். கடந்த ஐந்து ஆண்டுகளில் பி.எம்.இ.ஜி.பி., பி.எம். ஸ்வநிதி, அல்லது முத்ரா கடன் உங்களைத் தடுக்கலாம். கடனைத் திருப்பிச் செலுத்த வேண்டும்.',
    ),
  }),
  scheme({
    id: 'eshram',
    name: tx('e-Shram', 'இ-ஷ்ரம்'),
    category: 'livelihood',
    benefitKind: 'service',
    government: 'central',
    headline: tx(
      'An identity card for an unorganised worker. Not a cash payment.',
      'முறைசாராத் தொழிலாளருக்கான அடையாள அட்டை. பணம் அல்ல.',
    ),
    summary: tx(
      'A national registration. Other schemes, including the central maternity benefit, list an e-Shram card as one way to show you qualify.',
      'ஒரு தேசியப் பதிவு. மத்திய மகப்பேறு உதவி உட்பட வேறு திட்டங்கள், நீங்கள் தகுதி உள்ளவர் என்று காட்ட இ-ஷ்ரம் அட்டையை ஒரு வழியாகச் சொல்கின்றன.',
    ),
    plain: tx(
      'If you work without a regular government or company job, register free on eshram.gov.in and keep the card. The card itself does not pay you. It helps when another scheme asks who you are. Registration is free.',
      'நிரந்தர அரசு அல்லது நிறுவன வேலை இல்லாமல் நீங்கள் உழைத்தால், eshram.gov.in இல் இலவசமாகப் பதிந்து அட்டையை வைத்திருங்கள். அட்டையே உங்களுக்குப் பணம் தராது. வேறு திட்டம் நீங்கள் யார் என்று கேட்கும் போது அது உதவும். பதிவு இலவசம்.',
    ),
    benefits: [
      tx(
        'A unique registration for an unorganised worker aged 16 or older who is not a member of EPFO, ESIC or the government-funded NPS.',
        '16 வயது அல்லது அதற்கு மேற்பட்ட, இ.பி.எஃப்.ஓ., இ.எஸ்.ஐ.சி., அல்லது அரசு நிதியுடன் கூடிய என்.பி.எஸ். உறுப்பினர் அல்லாத முறைசாராத் தொழிலாளருக்கு ஒரு தனிப் பதிவு.',
      ),
    ],
    documents: [docs.aadhaar, docs.bank],
    applyUrl: 'https://eshram.gov.in/',
    whereToGo: tx(
      'The e-Shram website, or a common service centre. If they ask for a fee, use the website yourself.',
      'இ-ஷ்ரம் இணையதளம், அல்லது பொதுச் சேவை மையம். அவர்கள் கட்டணம் கேட்டால் இணையதளத்தை நீங்களே பயன்படுத்துங்கள்.',
    ),
    sourceUrl: 'https://eshram.gov.in/e-shram-objectives',
    sourceLabel: tx(
      'e-Shram portal, Ministry of Labour and Employment: who can register',
      'இ-ஷ்ரம் இணையதளம், தொழிலாளர் மற்றும் வேலைவாய்ப்பு அமைச்சகம்: யார் பதியலாம்',
    ),
    certainty: 'cited',
  }),
];
