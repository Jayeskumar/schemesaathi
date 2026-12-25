import { tx, type Localized } from './text';

export type DocRef = {
  id: string;
  label: Localized;
};

function doc(id: string, en: string, ta: string): DocRef {
  return { id, label: tx(en, ta) };
}

export const docs = {
  aadhaar: doc('aadhaar', 'Aadhaar', 'ஆதார்'),
  ration: doc('ration', 'Family ration card', 'குடும்ப அட்டை'),
  bank: doc(
    'bank',
    'Bank passbook, with the account linked to Aadhaar',
    'ஆதாருடன் இணைந்த வங்கிக் கணக்கின் பாஸ் புத்தகம்',
  ),
  photo: doc('photo', 'A recent passport-size photograph', 'அண்மைக் கால பாஸ்போர்ட் அளவு புகைப்படம்'),
  income: doc(
    'income',
    'Income certificate from the village administrative officer or the taluk office',
    'கிராம நிர்வாக அலுவலர் அல்லது வட்டாட்சியர் அலுவலக வருமானச் சான்று',
  ),
  community: doc('community', 'Community certificate', 'சமூகச் சான்று'),
  disability: doc(
    'disability',
    'Disability certificate issued by a government medical board',
    'அரசு மருத்துவக் குழு வழங்கும் மாற்றுத்திறன் சான்று',
  ),
  age: doc(
    'age',
    'Age proof, such as Aadhaar, a birth certificate, or a school record',
    'வயது சான்று: ஆதார், பிறப்புச் சான்று, அல்லது பள்ளிப் பதிவு',
  ),
  student: doc(
    'student',
    'Bonafide or study certificate from the school or college',
    'பள்ளி அல்லது கல்லூரி படிப்புச் சான்று',
  ),
  classes6to12: doc(
    'classes-6-12',
    'Proof of studying classes 6 to 12 in a government school, or in Tamil-medium aided school',
    'அரசுப் பள்ளியில், அல்லது தமிழ் வழி அரசு உதவி பெறும் பள்ளியில், 6 முதல் 12 வகுப்பு வரை படித்த சான்று',
  ),
  land: doc(
    'land',
    'Land record: patta, chitta, or the village administrative officer’s extract',
    'நில ஆவணம்: பட்டா, சிட்டா, அல்லது கிராம நிர்வாக அலுவலர் சாறு',
  ),
  death: doc('death', 'Death certificate', 'இறப்புச் சான்று'),
  legalHeir: doc('legal-heir', 'Legal-heir certificate', 'வாரிசுச் சான்று'),
  bpl: doc(
    'bpl',
    'Proof the household is in the below-poverty-line or NFSA list, often the priority ration card',
    'வறுமைக் கோடு அல்லது தேசிய உணவுப் பாதுகாப்புப் பட்டியலில் உள்ளதற்கான சான்று, பெரும்பாலும் முன்னுரிமை குடும்ப அட்டை',
  ),
  sterilisation: doc(
    'sterilisation',
    'Family-planning surgery certificate',
    'குடும்பக் கட்டுப்பாடு அறுவைச் சான்று',
  ),
  residence: doc(
    'residence',
    'Proof that the family lives in Tamil Nadu',
    'குடும்பம் தமிழ்நாட்டில் வாழ்வதற்கான சான்று',
  ),
  noMaleChild: doc(
    'no-male-child',
    'Certificate that the family has no male child',
    'குடும்பத்தில் ஆண் குழந்தை இல்லை என்ற சான்று',
  ),
  jobCard: doc(
    'job-card',
    'Rural job card (VB-G RAM G, which replaced MGNREGA), if you already have one. The panchayat issues it.',
    'வேலை அட்டை. ஏற்கெனவே இல்லை என்றால் ஊராட்சி வழங்கும்.',
  ),
};
