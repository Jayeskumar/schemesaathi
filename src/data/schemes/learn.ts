import { docs } from '../docs';
import { scheme } from '../scheme';
import { tx } from '../text';

const charter = 'https://cms.tn.gov.in/cms_migrated/document/docfiles/swwe_e_cc_2025_26.pdf';
const nsp = 'https://scholarships.gov.in/';
const schoolDocs = [docs.aadhaar, docs.bank, docs.student, docs.photo];

const portalCaution = tx(
  'The maintenance amount depends on the course and on whether the student stays in a hostel. Read the live table on the National Scholarship Portal. Ignore a single figure copied in a message.',
  'பராமரிப்புத் தொகை பாடத்தையும் மாணவர் விடுதியில் தங்குகிறாரா என்பதையும் பொறுத்தது. தேசிய உதவித்தொகை இணையதளத்தின் நடப்பு அட்டவணையைப் படியுங்கள். ஒரு செய்தியில் நகலெடுத்த ஒற்றை எண்ணைப் புறக்கணியுங்கள்.',
);

export const learnSchemes = [
  scheme({
    id: 'pudhumai-penn',
    name: tx(
      'Pudhumai Penn (Moovalur Ramamirtham Ammaiyar Higher Education Assurance)',
      'புதுமைப் பெண் (மூவலூர் ராமாமிர்தம் அம்மையார் உயர்கல்வி உறுதித் திட்டம்)',
    ),
    category: 'education',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx(
      '₹1,000 a month through the first recognised higher-education course',
      'முதல் அங்கீகரிக்கப்பட்ட உயர்கல்விப் பாடம் முடியும் வரை மாதம் ₹1,000',
    ),
    summary: tx(
      'For a young woman who studied classes 6 to 12 in a government school, or in Tamil-medium aided school, and who is now in higher education. There is no income ceiling.',
      'அரசுப் பள்ளியில், அல்லது தமிழ் வழி அரசு உதவி பெறும் பள்ளியில், 6 முதல் 12 வரை படித்த இளம் பெண்ணுக்கு. இப்போது உயர்கல்வியில் இருக்க வேண்டும். வருமான உச்சவரம்பு இல்லை.',
    ),
    plain: tx(
      'If you are a young woman from a government school and you have joined a recognised college, diploma, or ITI, ₹1,000 a month can come to your bank account until that first course ends. Distance education is not included. Your college has to forward the application.',
      'நீங்கள் அரசுப் பள்ளியில் படித்த இளம் பெண், அங்கீகரிக்கப்பட்ட கல்லூரி, பட்டயம், அல்லது தொழில் பயிற்சியில் சேர்ந்திருந்தால், அந்த முதல் பாடம் முடியும் வரை உங்கள் வங்கிக் கணக்கில் மாதம் ₹1,000 வரலாம். தொலைதூரக் கல்வி சேராது. விண்ணப்பத்தைக் கல்லூரி அனுப்ப வேண்டும்.',
    ),
    benefits: [
      tx('₹1,000 a month, paid directly to the student’s bank account.', 'மாதம் ₹1,000, மாணவியின் வங்கிக் கணக்கில் நேரடியாக.'),
      tx(
        'It can be held along with other scholarships. It is only for the first higher-education course.',
        'மற்ற உதவித்தொகைகளுடன் இதை வைத்திருக்கலாம். முதல் உயர்கல்விப் பாடத்துக்கு மட்டும்.',
      ),
    ],
    documents: [...schoolDocs, docs.classes6to12],
    applyUrl: 'https://pudhumaipenn.tn.gov.in/',
    whereToGo: tx(
      'The nodal officer at your college. Students apply on the portal. The college verifies.',
      'உங்கள் கல்லூரியின் பொறுப்பு அலுவலர். மாணவியர் இணையதளத்தில் விண்ணப்பிப்பர். கல்லூரி சரிபார்க்கும்.',
    ),
    sourceUrl: charter,
    sourceLabel: tx(
      'Social Welfare Citizen’s Charter 2025, section 2.1.1, and the Pudhumai Penn portal',
      'சமூக நலக் குடிமக்கள் பட்டியல் 2025, பிரிவு 2.1.1, மற்றும் புதுமைப் பெண் இணையதளம்',
    ),
    certainty: 'cited',
  }),
  scheme({
    id: 'tamizh-pudhalvan',
    name: tx('Tamizh Pudhalvan Scheme', 'தமிழ் புதல்வன் திட்டம்'),
    category: 'education',
    benefitKind: 'cash',
    government: 'tamil-nadu',
    headline: tx(
      '₹1,000 a month for a young man from a government school, in higher education',
      'அரசுப் பள்ளியிலிருந்து உயர்கல்விக்குச் சென்ற இளைஞருக்கு மாதம் ₹1,000',
    ),
    summary: tx(
      'The same ₹1,000 monthly incentive as Pudhumai Penn, for male students who studied classes 6 to 12 in a government school or in Tamil-medium aided school.',
      'புதுமைப் பெண் போலவே மாதம் ₹1,000. அரசுப் பள்ளியில் அல்லது தமிழ் வழி அரசு உதவி பெறும் பள்ளியில் 6 முதல் 12 வரை படித்த ஆண் மாணவருக்கு.',
    ),
    plain: tx(
      'Young men from government schools can receive ₹1,000 a month during the first recognised college, diploma, or ITI course. There is no income ceiling. Apply through the college.',
      'அரசுப் பள்ளிகளிலிருந்து வந்த இளைஞர்கள் முதல் அங்கீகரிக்கப்பட்ட கல்லூரி, பட்டயம், அல்லது தொழில் பயிற்சி பாடத்தின் போது மாதம் ₹1,000 பெறலாம். வருமான உச்சவரம்பு இல்லை. கல்லூரி வழியாக விண்ணப்பிக்கவும்.',
    ),
    benefits: [
      tx('₹1,000 a month. No income ceiling. First higher-education course only.', 'மாதம் ₹1,000. வருமான உச்சவரம்பு இல்லை. முதல் உயர்கல்விப் பாடம் மட்டும்.'),
    ],
    documents: [...schoolDocs, docs.classes6to12],
    applyUrl: charter,
    whereToGo: tx(
      'The college nodal officer, on the UMIS portal described in the citizen’s charter.',
      'குடிமக்கள் பட்டியல் சொல்லும் யுஎம்ஐஎஸ் தளத்தில் கல்லூரிப் பொறுப்பு அலுவலர்.',
    ),
    sourceUrl: charter,
    sourceLabel: tx(
      'Social Welfare Citizen’s Charter 2025, section 2.1.2',
      'சமூக நலக் குடிமக்கள் பட்டியல் 2025, பிரிவு 2.1.2',
    ),
    certainty: 'cited',
    caution: tx(
      'The charter is the 2025 edition. Confirm with the college that this year’s applications are open.',
      'பட்டியல் 2025 பதிப்பு. இந்த ஆண்டு விண்ணப்பம் திறந்திருக்கிறதா என்று கல்லூரியில் உறுதி செய்யுங்கள்.',
    ),
  }),
  scheme({
    id: 'nmms',
    name: tx('National Means-cum-Merit Scholarship', 'தேசிய வருமான-தகுதி உதவித்தொகை'),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx('₹12,000 a year for classes 9 to 12, after a state exam', 'மாநிலத் தேர்வுக்குப் பின் 9 முதல் 12 வகுப்புக்கு ஆண்டுக்கு ₹12,000'),
    summary: tx(
      'A scholarship for students in government, aided, and local-body schools whose parental income is within ₹1.5 lakh, selected by an exam.',
      'பெற்றோர் வருமானம் ₹1.5 இலட்சத்துக்குள் உள்ள, அரசு, உதவி பெறும், உள்ளாட்சிப் பள்ளி மாணவர்களுக்கு, ஒரு தேர்வு வழியாகத் தேர்ந்தெடுக்கப்படும் உதவித்தொகை.',
    ),
    plain: tx(
      'This is not automatic. Your child sits an exam in class 8. If selected, the scholarship for classes 9 to 12 is ₹12,000 a year on the Ministry’s Hindi scheme page. An older English page still says ₹6,000. Ask the head teacher which figure the state is paying this year.',
      'இது தானாக வராது. உங்கள் பிள்ளை 8ஆம் வகுப்பில் ஒரு தேர்வு எழுதும். தேர்வானால் 9 முதல் 12 வகுப்பு உதவித்தொகை அமைச்சகத்தின் இந்தித் திட்டப் பக்கத்தில் ஆண்டுக்கு ₹12,000. பழைய ஆங்கிலப் பக்கம் இன்னும் ₹6,000 என்று சொல்கிறது. இந்த ஆண்டு மாநிலம் எந்தத் தொகையைத் தருகிறது என்று தலைமையாசிரியரிடம் கேளுங்கள்.',
    ),
    benefits: [
      tx(
        'The Department of School Education’s Hindi page says the rate rose from ₹6,000 to ₹12,000 a year from 1 April 2017, for one lakh fresh scholarships.',
        'பள்ளிக் கல்வித் துறையின் இந்திப் பக்கம், 1 ஏப்ரல் 2017 முதல் தொகை ஆண்டுக்கு ₹6,000லிருந்து ₹12,000 ஆக உயர்ந்தது என்றும், ஒரு இலட்சம் புதிய உதவித்தொகைகள் என்றும் சொல்கிறது.',
      ),
      tx(
        'Parental income not above ₹1,50,000. The student studies in a government, aided, or local-body school and is chosen through the state exam.',
        'பெற்றோர் வருமானம் ₹1,50,000க்கு மேல் இல்லை. மாணவர் அரசு, உதவி பெறும், அல்லது உள்ளாட்சிப் பள்ளியில் படிக்க வேண்டும். மாநிலத் தேர்வு வழியாகத் தேர்வாக வேண்டும்.',
      ),
    ],
    documents: [...schoolDocs, docs.income],
    applyUrl: nsp,
    whereToGo: tx(
      'The class teacher or head teacher, before the state exam. Renewal later goes through the National Scholarship Portal.',
      'மாநிலத் தேர்வுக்கு முன் வகுப்பு ஆசிரியர் அல்லது தலைமையாசிரியர். பின்னர் புதுப்பிப்பு தேசிய உதவித்தொகை இணையதளம் வழியாக.',
    ),
    sourceUrl: 'https://dsel.education.gov.in/hi/scheme/nmmss',
    sourceLabel: tx(
      'Department of School Education and Literacy, National Means-cum-Merit page (Hindi). The English ministry page is older and still shows ₹6,000.',
      'பள்ளிக் கல்வி மற்றும் எழுத்தறிவுத் துறை, தேசிய வருமான-தகுதிப் பக்கம் (இந்தி). ஆங்கில அமைச்சகப் பக்கம் பழையது. அது இன்னும் ₹6,000ஐக் காட்டுகிறது.',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'Because the two ministry pages disagree, treat ₹12,000 as the later published rate and confirm this year’s payment with the school.',
      'இரண்டு அமைச்சகப் பக்கங்கள் வேறுபடுவதால் ₹12,000ஐப் பின்னர் வெளியிடப்பட்ட விகிதமாக எடுத்து, இந்த ஆண்டு செலுத்தும் தொகையைப் பள்ளியில் உறுதி செய்யுங்கள்.',
    ),
  }),
  scheme({
    id: 'pre-matric-sc',
    name: tx('Pre-Matric Scholarship for SC students', 'பட்டியல் சாதிய மாணவர்களுக்கான முன்-மெட்ரிக் உதவித்தொகை'),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx('Support for classes 9 and 10', '9 மற்றும் 10ஆம் வகுப்புகளுக்கான உதவி'),
    summary: tx(
      'A centrally sponsored scholarship for Scheduled Caste students in classes 9 and 10, within the income ceiling on the portal.',
      '9 மற்றும் 10ஆம் வகுப்பு பட்டியல் சாதிய மாணவர்களுக்கான மத்திய உதவித்தொகை. வருமான உச்சவரம்பு இணையதளத்தில் உள்ளது.',
    ),
    plain: tx(
      'If your child is in class 9 or 10 and the family has a Scheduled Caste certificate, ask the school about the pre-matric scholarship on the national portal. The money is meant to keep the student in school. The exact amount is on the portal, not in a forward.',
      'உங்கள் பிள்ளை 9 அல்லது 10ஆம் வகுப்பில் இருந்து, குடும்பத்திடம் பட்டியல் சாதிச் சான்று இருந்தால், தேசிய இணையதள முன்-மெட்ரிக் உதவித்தொகை பற்றிப் பள்ளியில் கேளுங்கள். மாணவரைப் பள்ளியில் நிறுத்துவதற்கான பணம் இது. சரியான தொகை இணையதளத்தில் உள்ளது. ஒரு பகிர்வில் இல்லை.',
    ),
    benefits: [
      tx('Course-related support for classes 9 and 10, paid as published on the National Scholarship Portal.', '9 மற்றும் 10ஆம் வகுப்புகளுக்கான பாட உதவி. தேசிய உதவித்தொகை இணையதளம் வெளியிடும்படி.'),
    ],
    documents: [...schoolDocs, docs.community, docs.income],
    applyUrl: nsp,
    whereToGo: tx('The school, then the National Scholarship Portal.', 'பள்ளி, பிறகு தேசிய உதவித்தொகை இணையதளம்.'),
    sourceUrl: nsp,
    sourceLabel: tx('National Scholarship Portal', 'தேசிய உதவித்தொகை இணையதளம்'),
    certainty: 'partial',
    uncertainty: tx(
      'Recent central instructions have limited SC pre-matric scholarships to classes 9 and 10, and have used a parental income ceiling of ₹2.5 lakh. Confirm both on the portal for this academic year.',
      'அண்மை மத்திய அறிவுறுத்தல்கள் பட்டியல் சாதி முன்-மெட்ரிக் உதவித்தொகையை 9 மற்றும் 10ஆம் வகுப்புகளுக்குள் வைத்துள்ளன. பெற்றோர் வருமான உச்சவரம்பை ₹2.5 இலட்சம் என்று பயன்படுத்தியுள்ளன. இந்தக் கல்வியாண்டுக்கு இரண்டையும் இணையதளத்தில் உறுதி செய்யுங்கள்.',
    ),
    caution: portalCaution,
  }),
  scheme({
    id: 'post-matric-sc',
    name: tx('Post-Matric Scholarship for SC students', 'பட்டியல் சாதிய மாணவர்களுக்கான பின்-மெட்ரிக் உதவித்தொகை'),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx('Fees and a maintenance allowance after class 10', '10ஆம் வகுப்புக்குப் பின் கட்டணம் மற்றும் பராமரிப்பு உதவி'),
    summary: tx(
      'For Scheduled Caste students studying after class 10, in India, within the income ceiling published for the year.',
      '10ஆம் வகுப்புக்குப் பின் இந்தியாவில் படிக்கும் பட்டியல் சாதிய மாணவர்களுக்கு. அந்த ஆண்டு வெளியிடப்பட்ட வருமான உச்சவரம்புக்குள்.',
    ),
    plain: tx(
      'After class 10, a student with a Scheduled Caste certificate can apply on the national scholarship website. It covers compulsory fees and a maintenance amount that changes with the course. Your college scholarship section should help you apply. You do not need a paid agent.',
      '10ஆம் வகுப்புக்குப் பின், பட்டியல் சாதிச் சான்று உள்ள மாணவர் தேசிய உதவித்தொகை இணையதளத்தில் விண்ணப்பிக்கலாம். கட்டாயக் கட்டணம் மற்றும் பாடத்துக்கு ஏற்ப மாறும் பராமரிப்புத் தொகை அடங்கும். கல்லூரி உதவித்தொகைப் பிரிவு விண்ணப்பிக்க உதவ வேண்டும். பணம் வாங்கும் முகவர் தேவையில்லை.',
    ),
    benefits: [
      tx(
        'Compulsory non-refundable fees and a maintenance allowance, at the rates in that year’s scheme guidelines.',
        'திரும்ப வராத கட்டாயக் கட்டணம் மற்றும் அந்த ஆண்டு வழிகாட்டுதலிலுள்ள விகிதத்தில் பராமரிப்பு உதவி.',
      ),
    ],
    documents: [...schoolDocs, docs.community, docs.income],
    applyUrl: nsp,
    whereToGo: tx(
      'The institution’s scholarship cell, then scholarships.gov.in. Watch the portal’s last date.',
      'நிறுவனத்தின் உதவித்தொகை அறை, பிறகு scholarships.gov.in. இணையதளத்தின் கடைசி நாளைக் கவனியுங்கள்.',
    ),
    sourceUrl: nsp,
    sourceLabel: tx(
      'National Scholarship Portal, Ministry of Social Justice and Empowerment scheme',
      'தேசிய உதவித்தொகை இணையதளம், சமூக நீதி மற்றும் அதிகாரமளித்தல் அமைச்சகத் திட்டம்',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The parental income ceiling in recent guidelines has been ₹2.5 lakh a year. Confirm the ceiling and the maintenance table for this year on the portal.',
      'அண்மை வழிகாட்டுதல்களில் பெற்றோர் வருமான உச்சவரம்பு ஆண்டுக்கு ₹2.5 இலட்சம். இந்த ஆண்டு உச்சவரம்பு மற்றும் பராமரிப்பு அட்டவணையை இணையதளத்தில் உறுதி செய்யுங்கள்.',
    ),
    caution: portalCaution,
  }),
  scheme({
    id: 'pre-matric-st',
    name: tx('Pre-Matric Scholarship for ST students', 'பட்டியல் பழங்குடியின மாணவர்களுக்கான முன்-மெட்ரிக் உதவித்தொகை'),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx('School support for Scheduled Tribe students', 'பட்டியல் பழங்குடியின மாணவர்களுக்கான பள்ளி உதவி'),
    summary: tx(
      'The Ministry of Tribal Affairs scholarship for school students, within the year’s income ceiling.',
      'பழங்குடியினர் விவகார அமைச்சகத்தின் பள்ளி மாணவர் உதவித்தொகை. அந்த ஆண்டு வருமான உச்சவரம்புக்குள்.',
    ),
    plain: tx(
      'If the student has a Scheduled Tribe certificate, ask the school to open the pre-matric scholarship on the national portal. Tamil Nadu has fewer Scheduled Tribe families, and the certificate still matters.',
      'மாணவரிடம் பட்டியல் பழங்குடியினச் சான்று இருந்தால், தேசிய இணையதள முன்-மெட்ரிக் உதவித்தொகையைப் பள்ளி திறக்கச் சொல்லுங்கள். தமிழ்நாட்டில் பட்டியல் பழங்குடியினக் குடும்பங்கள் குறைவு. சான்று இருந்தாலும் இது பொருந்தும்.',
    ),
    benefits: [
      tx('Support at the rate published for the current year on the National Scholarship Portal.', 'தேசிய உதவித்தொகை இணையதளம் இந்த ஆண்டுக்கு வெளியிடும் விகிதத்தில் உதவி.'),
    ],
    documents: [...schoolDocs, docs.community, docs.income],
    applyUrl: nsp,
    whereToGo: tx('The school, then the National Scholarship Portal.', 'பள்ளி, பிறகு தேசிய உதவித்தொகை இணையதளம்.'),
    sourceUrl: nsp,
    sourceLabel: tx('National Scholarship Portal', 'தேசிய உதவித்தொகை இணையதளம்'),
    certainty: 'partial',
    uncertainty: tx(
      'Class coverage and the income ceiling should be read on the portal for this year before you apply.',
      'விண்ணப்பிக்கும் முன் இந்த ஆண்டு வகுப்பு வரம்பு மற்றும் வருமான உச்சவரம்பை இணையதளத்தில் படியுங்கள்.',
    ),
    caution: portalCaution,
  }),
  scheme({
    id: 'post-matric-st',
    name: tx('Post-Matric Scholarship for ST students', 'பட்டியல் பழங்குடியின மாணவர்களுக்கான பின்-மெட்ரிக் உதவித்தொகை'),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx('Fees and maintenance after class 10', '10ஆம் வகுப்புக்குப் பின் கட்டணம் மற்றும் பராமரிப்பு'),
    summary: tx(
      'For Scheduled Tribe students after class 10. The Ministry of Tribal Affairs publishes the year’s rates.',
      '10ஆம் வகுப்புக்குப் பின் பட்டியல் பழங்குடியின மாணவர்களுக்கு. அந்த ஆண்டு விகிதங்களைப் பழங்குடியினர் விவகார அமைச்சகம் வெளியிடும்.',
    ),
    plain: tx(
      'After class 10, apply on the national scholarship website with the Scheduled Tribe certificate. The college scholarship section is the right help. A shop that charges a fee is not.',
      '10ஆம் வகுப்புக்குப் பின் பட்டியல் பழங்குடியினச் சான்றுடன் தேசிய உதவித்தொகை இணையதளத்தில் விண்ணப்பிக்கவும். கல்லூரி உதவித்தொகைப் பிரிவே சரியான உதவி. கட்டணம் வாங்கும் கடை அல்ல.',
    ),
    benefits: [
      tx('Compulsory fees and a maintenance allowance at the published rates.', 'வெளியிடப்பட்ட விகிதத்தில் கட்டாயக் கட்டணம் மற்றும் பராமரிப்பு உதவி.'),
    ],
    documents: [...schoolDocs, docs.community, docs.income],
    applyUrl: nsp,
    whereToGo: tx('The college scholarship cell and scholarships.gov.in.', 'கல்லூரி உதவித்தொகை அறை மற்றும் scholarships.gov.in.'),
    sourceUrl: nsp,
    sourceLabel: tx('National Scholarship Portal', 'தேசிய உதவித்தொகை இணையதளம்'),
    certainty: 'partial',
    uncertainty: tx(
      'Confirm this year’s income ceiling on the portal. Recent tribal-affairs guidelines have used ₹2.5 lakh.',
      'இந்த ஆண்டு வருமான உச்சவரம்பை இணையதளத்தில் உறுதி செய்யுங்கள். அண்மைப் பழங்குடியினர் விவகார வழிகாட்டுதல்கள் ₹2.5 இலட்சத்தைப் பயன்படுத்தியுள்ளன.',
    ),
    caution: portalCaution,
  }),
  scheme({
    id: 'pre-matric-obc',
    name: tx(
      'Pre-Matric Scholarship for OBC, EBC and DNT students',
      'இதர பிற்படுத்தப்பட்ட, பொருளாதாரத்தில் பலவீனமான, மற்றும் நாடோடி இன மாணவர்களுக்கான முன்-மெட்ரிக் உதவித்தொகை',
    ),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx('School support where the central list matches', 'மத்தியப் பட்டியல் பொருந்தும் இடத்தில் பள்ளி உதவி'),
    summary: tx(
      'A central scholarship for Other Backward Classes and related groups. Tamil Nadu’s BC and MBC lists are not the same as the central OBC list.',
      'இதர பிற்படுத்தப்பட்டோர் மற்றும் தொடர்புடைய குழுக்களுக்கான மத்திய உதவித்தொகை. தமிழ்நாட்டின் பி.சி. மற்றும் மிகவும் பிற்படுத்தப்பட்ட பட்டியல் மத்திய ஓ.பி.சி. பட்டியல் அல்ல.',
    ),
    plain: tx(
      'A Tamil Nadu community certificate that says BC or MBC does not always mean the central scholarship will accept it. Check the central list, then apply on the national portal if the school says you are on it.',
      'தமிழ்நாட்டுச் சான்று பி.சி. அல்லது மிகவும் பிற்படுத்தப்பட்டோர் என்று சொன்னால், மத்திய உதவித்தொகை அதை எப்போதும் ஏற்கும் என்று அர்த்தமல்ல. மத்தியப் பட்டியலைப் பாருங்கள். பள்ளி நீங்கள் அதில் உள்ளீர்கள் என்றால் தேசிய இணையதளத்தில் விண்ணப்பிக்கவும்.',
    ),
    benefits: [
      tx('Support for the classes the current year’s guidelines cover, at the portal’s rates.', 'இந்த ஆண்டு வழிகாட்டுதல் உள்ளடக்கும் வகுப்புகளுக்கு, இணையதள விகிதத்தில் உதவி.'),
    ],
    documents: [...schoolDocs, docs.community, docs.income],
    applyUrl: nsp,
    whereToGo: tx('The school, after checking the central list.', 'மத்தியப் பட்டியலைப் பார்த்த பின் பள்ளி.'),
    sourceUrl: nsp,
    sourceLabel: tx('National Scholarship Portal', 'தேசிய உதவித்தொகை இணையதளம்'),
    certainty: 'partial',
    uncertainty: tx(
      'Class range and income ceiling change by yearly guideline. Confirm both before applying.',
      'வகுப்பு வரம்பு மற்றும் வருமான உச்சவரம்பு ஆண்டு வழிகாட்டுதலில் மாறும். விண்ணப்பிக்கும் முன் இரண்டையும் உறுதி செய்யுங்கள்.',
    ),
    caution: portalCaution,
  }),
  scheme({
    id: 'post-matric-obc',
    name: tx('Post-Matric Scholarship for OBC students', 'இதர பிற்படுத்தப்பட்ட மாணவர்களுக்கான பின்-மெட்ரிக் உதவித்தொகை'),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx('Fees and maintenance after class 10, if the central list matches', 'மத்தியப் பட்டியல் பொருந்தினால் 10ஆம் வகுப்புக்குப் பின் கட்டணம் மற்றும் பராமரிப்பு'),
    summary: tx(
      'For students after class 10 who are on the central Other Backward Classes list, within that year’s income ceiling.',
      'மத்திய இதர பிற்படுத்தப்பட்டோர் பட்டியலில் உள்ள, 10ஆம் வகுப்புக்குப் பின் படிக்கும் மாணவர்களுக்கு. அந்த ஆண்டு வருமான உச்சவரம்புக்குள்.',
    ),
    plain: tx(
      'After class 10, this scholarship can pay fees and a maintenance amount. Your Tamil Nadu BC or MBC certificate has to match the central list. The college section and the national portal are the two places that matter.',
      '10ஆம் வகுப்புக்குப் பின் இந்த உதவித்தொகை கட்டணம் மற்றும் பராமரிப்புத் தொகையைத் தரலாம். உங்கள் தமிழ்நாட்டு பி.சி. அல்லது மிகவும் பிற்படுத்தப்பட்ட சான்று மத்தியப் பட்டியலுடன் பொருந்த வேண்டும். கல்லூரிப் பிரிவும் தேசிய இணையதளமும் தான் முக்கியம்.',
    ),
    benefits: [
      tx('Compulsory fees and a maintenance allowance at the published rates.', 'வெளியிடப்பட்ட விகிதத்தில் கட்டாயக் கட்டணம் மற்றும் பராமரிப்பு உதவி.'),
    ],
    documents: [...schoolDocs, docs.community, docs.income],
    applyUrl: nsp,
    whereToGo: tx('The college scholarship cell and scholarships.gov.in.', 'கல்லூரி உதவித்தொகை அறை மற்றும் scholarships.gov.in.'),
    sourceUrl: nsp,
    sourceLabel: tx('National Scholarship Portal', 'தேசிய உதவித்தொகை இணையதளம்'),
    certainty: 'partial',
    uncertainty: tx(
      'Recent guidelines have used a parental income ceiling of ₹2.5 lakh. Confirm it for this year.',
      'அண்மை வழிகாட்டுதல்கள் பெற்றோர் வருமான உச்சவரம்பை ₹2.5 இலட்சம் என்று வைத்துள்ளன. இந்த ஆண்டுக்கு உறுதி செய்யுங்கள்.',
    ),
    caution: portalCaution,
  }),
  scheme({
    id: 'disability-scholarship',
    name: tx(
      'Scholarships for students with disabilities',
      'மாற்றுத்திறன் உள்ள மாணவர்களுக்கான உதவித்தொகைகள்',
    ),
    category: 'education',
    benefitKind: 'scholarship',
    government: 'central',
    headline: tx(
      'Pre-matric and post-matric support, with a disability certificate',
      'மாற்றுத்திறன் சான்றுடன் முன்-மெட்ரிக் மற்றும் பின்-மெட்ரிக் உதவி',
    ),
    summary: tx(
      'National scholarships for students with a benchmark disability. Apply on the same scholarship portal, with the medical certificate.',
      'குறிப்பிட்ட அளவு மாற்றுத்திறன் உள்ள மாணவர்களுக்கான தேசிய உதவித்தொகை. மருத்துவச் சான்றுடன் அதே உதவித்தொகை இணையதளத்தில் விண்ணப்பிக்கவும்.',
    ),
    plain: tx(
      'A student with a government disability certificate can apply for a scholarship as well as any community scholarship they also qualify for. Use the national portal. Take the disability certificate, not only the community certificate.',
      'அரசு மாற்றுத்திறன் சான்று உள்ள மாணவர், தான் தகுதியான சமூக உதவித்தொகையுடன் ஒரு மாற்றுத்திறன் உதவித்தொகைக்கும் விண்ணப்பிக்கலாம். தேசிய இணையதளத்தைப் பயன்படுத்துங்கள். சமூகச் சான்று மட்டும் போதாது. மாற்றுத்திறன் சான்றையும் கொண்டு செல்லுங்கள்.',
    ),
    benefits: [
      tx(
        'Pre-matric and post-matric scholarships under the Department of Empowerment of Persons with Disabilities, at the rates on the portal.',
        'மாற்றுத்திறனாளிகளுக்கு அதிகாரமளிக்கும் துறையின் முன்-மெட்ரிக் மற்றும் பின்-மெட்ரிக் உதவித்தொகைகள். விகிதங்கள் இணையதளத்தில்.',
      ),
    ],
    documents: [...schoolDocs, docs.disability, docs.income],
    applyUrl: nsp,
    whereToGo: tx('The school or college, and scholarships.gov.in.', 'பள்ளி அல்லது கல்லூரி, மற்றும் scholarships.gov.in.'),
    sourceUrl: nsp,
    sourceLabel: tx(
      'National Scholarship Portal, scholarships for students with disabilities',
      'தேசிய உதவித்தொகை இணையதளம், மாற்றுத்திறன் உள்ள மாணவர் உதவித்தொகைகள்',
    ),
    certainty: 'partial',
    uncertainty: tx(
      'The disability percentage and the income ceiling are defined in the year’s guideline. A 40% certificate is the usual benchmark. Confirm it on the portal.',
      'மாற்றுத்திறன் விழுக்காடு மற்றும் வருமான உச்சவரம்பு அந்த ஆண்டு வழிகாட்டுதலில் வரையறுக்கப்படும். 40% சான்று வழக்கமான அளவுகோல். இணையதளத்தில் உறுதி செய்யுங்கள்.',
    ),
    caution: portalCaution,
  }),
  scheme({
    id: 'pm-poshan',
    name: tx('PM POSHAN (mid-day meal)', 'பி.எம். போஷண் (மதிய உணவு)'),
    category: 'nutrition',
    benefitKind: 'service',
    government: 'central',
    headline: tx(
      'A hot meal on school days for classes 1 to 8',
      '1 முதல் 8 வகுப்பு வரை பள்ளி நாட்களில் ஒரு சூடான உணவு',
    ),
    summary: tx(
      'The national school meal for children in government and government-aided schools. It is food, not a cash transfer to the family.',
      'அரசு மற்றும் அரசு உதவி பெறும் பள்ளிக் குழந்தைகளுக்கான தேசியப் பள்ளி உணவு. இது குடும்பத்துக்கு வரும் பணம் அல்ல. உணவு.',
    ),
    plain: tx(
      'If your child is in class 1 to 8 in a government or aided school, they should get the school meal. You do not apply online. If the meal stops, ask the head teacher and the panchayat. Do not accept a promise that someone will “collect the meal money” for you.',
      'உங்கள் பிள்ளை அரசு அல்லது உதவி பெறும் பள்ளியில் 1 முதல் 8 வகுப்பில் இருந்தால் பள்ளி உணவு கிடைக்க வேண்டும். இணையத்தில் விண்ணப்பிக்க வேண்டியதில்லை. உணவு நின்றால் தலைமையாசிரியரிடமும் ஊராட்சியிடமும் கேளுங்கள். யாராவது “உணவுப் பணத்தை வாங்கித் தருவோம்” என்றால் ஏற்க வேண்டாம்.',
    ),
    benefits: [
      tx(
        'A cooked meal on school days, at the nutrition norm in the PM POSHAN guidelines, for classes 1 to 8.',
        'பி.எம். போஷண் வழிகாட்டுதலின் சத்து அளவில், 1 முதல் 8 வகுப்புக்கு, பள்ளி நாட்களில் சமைத்த உணவு.',
      ),
    ],
    documents: [docs.student],
    applyUrl: 'https://pmposhan.education.gov.in/',
    whereToGo: tx('The school. There is no family application.', 'பள்ளி. குடும்ப விண்ணப்பம் இல்லை.'),
    sourceUrl: 'https://pmposhan.education.gov.in/',
    sourceLabel: tx('PM POSHAN, Ministry of Education', 'பி.எம். போஷண், கல்வி அமைச்சகம்'),
    certainty: 'cited',
  }),
  scheme({
    id: 'breakfast',
    name: tx('Chief Minister’s Breakfast Scheme', 'முதலமைச்சரின் காலை உணவுத் திட்டம்'),
    category: 'nutrition',
    benefitKind: 'service',
    government: 'tamil-nadu',
    headline: tx(
      'Breakfast at government primary schools, and at aided primary schools in rural areas',
      'அரசுத் தொடக்கப் பள்ளிகளிலும், ஊரக அரசு உதவி பெறும் தொடக்கப் பள்ளிகளிலும் காலை உணவு',
    ),
    summary: tx(
      'A Tamil Nadu meal before class for primary children. The citizen’s charter describes coverage of government primary schools and, from 2024, aided primary schools in rural areas.',
      'தொடக்க வகுப்புக் குழந்தைகளுக்கு வகுப்புக்கு முன் தமிழ்நாட்டு உணவு. குடிமக்கள் பட்டியல் அரசுத் தொடக்கப் பள்ளிகளையும், 2024 முதல் ஊரக அரசு உதவி பெறும் தொடக்கப் பள்ளிகளையும் விவரிக்கிறது.',
    ),
    plain: tx(
      'A child in class 1 to 5 at a covered school should get breakfast. You do not fill a form. Ask the school if your child’s class is included. This is food at school, not money.',
      'உள்ளடங்கிய பள்ளியில் 1 முதல் 5 வகுப்புக் குழந்தைக்குக் காலை உணவு கிடைக்க வேண்டும். படிவம் நிரப்ப வேண்டியதில்லை. உங்கள் பிள்ளையின் வகுப்பு சேர்ந்திருக்கிறதா என்று பள்ளியில் கேளுங்கள். இது பள்ளியில் உணவு. பணம் அல்ல.',
    ),
    benefits: [
      tx(
        'A breakfast meal on school days for primary classes in the schools named in the citizen’s charter.',
        'குடிமக்கள் பட்டியல் சொல்லும் பள்ளிகளின் தொடக்க வகுப்புகளுக்குப் பள்ளி நாட்களில் காலை உணவு.',
      ),
    ],
    documents: [docs.student],
    applyUrl: charter,
    whereToGo: tx('The head teacher. No separate application.', 'தலைமையாசிரியர். தனி விண்ணப்பம் இல்லை.'),
    sourceUrl: charter,
    sourceLabel: tx(
      'Social Welfare Citizen’s Charter 2025, Chief Minister’s Breakfast Scheme',
      'சமூக நலக் குடிமக்கள் பட்டியல் 2025, முதலமைச்சரின் காலை உணவுத் திட்டம்',
    ),
    certainty: 'cited',
    caution: tx(
      'Classes 6 to 8 get the mid-day meal. Breakfast in the charter is described for primary classes, standards 1 to 5.',
      '6 முதல் 8 வகுப்புக்கு மதிய உணவு உண்டு. பட்டியலில் காலை உணவு தொடக்க வகுப்புகளான 1 முதல் 5க்கு என்று விவரிக்கப்படுகிறது.',
    ),
  }),
];
