import { tx, type Localized } from './text';

export type District = {
  id: string;
  name: Localized;
  /** Chennai is treated as urban for rural-only schemes such as MGNREGA. */
  rural: boolean;
};

export const OUTSIDE_TAMIL_NADU = 'outside';

export const districts: District[] = [
  { id: 'ariyalur', name: tx('Ariyalur', 'அரியலூர்'), rural: true },
  { id: 'chengalpattu', name: tx('Chengalpattu', 'செங்கல்பட்டு'), rural: true },
  { id: 'chennai', name: tx('Chennai', 'சென்னை'), rural: false },
  { id: 'coimbatore', name: tx('Coimbatore', 'கோயம்புத்தூர்'), rural: true },
  { id: 'cuddalore', name: tx('Cuddalore', 'கடலூர்'), rural: true },
  { id: 'dharmapuri', name: tx('Dharmapuri', 'தர்மபுரி'), rural: true },
  { id: 'dindigul', name: tx('Dindigul', 'திண்டுக்கல்'), rural: true },
  { id: 'erode', name: tx('Erode', 'ஈரோடு'), rural: true },
  { id: 'kallakurichi', name: tx('Kallakurichi', 'கள்ளக்குறிச்சி'), rural: true },
  { id: 'kancheepuram', name: tx('Kancheepuram', 'காஞ்சிபுரம்'), rural: true },
  { id: 'kanniyakumari', name: tx('Kanniyakumari', 'கன்னியாகுமரி'), rural: true },
  { id: 'karur', name: tx('Karur', 'கரூர்'), rural: true },
  { id: 'krishnagiri', name: tx('Krishnagiri', 'கிருஷ்ணகிரி'), rural: true },
  { id: 'madurai', name: tx('Madurai', 'மதுரை'), rural: true },
  { id: 'mayiladuthurai', name: tx('Mayiladuthurai', 'மயிலாடுதுறை'), rural: true },
  { id: 'nagapattinam', name: tx('Nagapattinam', 'நாகப்பட்டினம்'), rural: true },
  { id: 'namakkal', name: tx('Namakkal', 'நாமக்கல்'), rural: true },
  { id: 'nilgiris', name: tx('Nilgiris', 'நீலகிரி'), rural: true },
  { id: 'perambalur', name: tx('Perambalur', 'பெரம்பலூர்'), rural: true },
  { id: 'pudukkottai', name: tx('Pudukkottai', 'புதுக்கோட்டை'), rural: true },
  { id: 'ramanathapuram', name: tx('Ramanathapuram', 'இராமநாதபுரம்'), rural: true },
  { id: 'ranipet', name: tx('Ranipet', 'ராணிப்பேட்டை'), rural: true },
  { id: 'salem', name: tx('Salem', 'சேலம்'), rural: true },
  { id: 'sivaganga', name: tx('Sivaganga', 'சிவகங்கை'), rural: true },
  { id: 'tenkasi', name: tx('Tenkasi', 'தென்காசி'), rural: true },
  { id: 'thanjavur', name: tx('Thanjavur', 'தஞ்சாவூர்'), rural: true },
  { id: 'theni', name: tx('Theni', 'தேனி'), rural: true },
  { id: 'thoothukudi', name: tx('Thoothukudi', 'தூத்துக்குடி'), rural: true },
  { id: 'tiruchirappalli', name: tx('Tiruchirappalli', 'திருச்சிராப்பள்ளி'), rural: true },
  { id: 'tirunelveli', name: tx('Tirunelveli', 'திருநெல்வேலி'), rural: true },
  { id: 'tirupathur', name: tx('Tirupathur', 'திருப்பத்தூர்'), rural: true },
  { id: 'tiruppur', name: tx('Tiruppur', 'திருப்பூர்'), rural: true },
  { id: 'tiruvallur', name: tx('Tiruvallur', 'திருவள்ளூர்'), rural: true },
  { id: 'tiruvannamalai', name: tx('Tiruvannamalai', 'திருவண்ணாமலை'), rural: true },
  { id: 'tiruvarur', name: tx('Tiruvarur', 'திருவாரூர்'), rural: true },
  { id: 'vellore', name: tx('Vellore', 'வேலூர்'), rural: true },
  { id: 'viluppuram', name: tx('Viluppuram', 'விழுப்புரம்'), rural: true },
  { id: 'virudhunagar', name: tx('Virudhunagar', 'விருதுநகர்'), rural: true },
];

export function districtById(id: string): District | undefined {
  return districts.find((district) => district.id === id);
}
