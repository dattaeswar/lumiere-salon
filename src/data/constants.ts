import type { Service, Artisan } from '../types'

export const services: Service[] = [
  {
    id: 'signature-cut',
    name: 'Signature Cut',
    price: 120,
    duration: '60 min',
    description:
      'A deeply personalised cut sculpted to your bone structure, lifestyle, and vision. Includes botanical shampoo, massage, and precision finish.',
    category: 'Cut',
    icon: 'scissors',
  },
  {
    id: 'artisan-color',
    name: 'Artisan Color',
    price: 250,
    duration: '180 min',
    description:
      'Hand-painted balayage or bespoke dimensional color using exclusive French pigments for a luminous, lived-in result of extraordinary depth.',
    category: 'Color',
    icon: 'sparkles',
  },
  {
    id: 'scalp-ritual',
    name: 'Scalp Ritual',
    price: 85,
    duration: '45 min',
    description:
      'A therapeutic ceremony combining ancient pressure-point massage with cold-pressed botanical serums for total renewal from root to tip.',
    category: 'Treatment',
    icon: 'leaf',
  },
  {
    id: 'global-creative',
    name: 'Global Creative',
    price: 400,
    duration: '240 min',
    description:
      'Our most coveted experience — an entirely bespoke transformation encompassing cut, color, and ritual treatment. Reserved for those who desire the extraordinary.',
    category: 'Signature',
    icon: 'star',
  },
]

export const artisans: Artisan[] = [
  {
    id: 'prabhas',
    name: 'Prabhas',
    specialty: 'Creative Vision',
    bio: 'Internationally acclaimed creative director known for transformative looks and bold editorial vision that redefines modern styling.',
    initials: 'PR',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Prabhas_at_his_best.jpg/440px-Prabhas_at_his_best.jpg',
  },
  {
    id: 'mahesh',
    name: 'Mahesh Babu',
    specialty: 'Precision Cutting',
    bio: 'Master of precision cuts with a signature style that balances classic elegance and contemporary edge — a true artisan of form.',
    initials: 'MB',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Mahesh_Babu_at_Spyder_audio_launch.jpg/440px-Mahesh_Babu_at_Spyder_audio_launch.jpg',
  },
  {
    id: 'ram-charan',
    name: 'Ram Charan',
    specialty: 'Color Artistry',
    bio: 'Award-winning colorist celebrated for luminous, dimensional color work using exclusive pigment techniques developed over a decade.',
    initials: 'RC',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Ram_Charan_at_the_Filmfare_Awards_South_2018_%28cropped%29.jpg/440px-Ram_Charan_at_the_Filmfare_Awards_South_2018_%28cropped%29.jpg',
  },
  {
    id: 'jr-ntr',
    name: 'Jr NTR',
    specialty: 'Texture & Renewal',
    bio: 'Specialist in texture definition and scalp rituals with a devoted following for transformative, high-impact treatments.',
    initials: 'JN',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Jr._NTR_at_RRR_success_meet.jpg/440px-Jr._NTR_at_RRR_success_meet.jpg',
  },
]

export const timeSlots: string[] = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
]
