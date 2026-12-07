import { ExperienceItem } from '@/types/os';

export interface BilingualExperienceItem extends ExperienceItem {
  roleTr: string;
  companyTr: string;
  periodTr: string;
  descriptionTr: string;
  achievementsTr: string[];
}

export const EXPERIENCE: BilingualExperienceItem[] = [
  {
    id: 'exp-advertising-production',
    role: 'Advertising & Creative Production',
    roleTr: 'Reklamcılık & Yaratıcı Yapım',
    company: 'Hüseyin Korumtaş Studio',
    companyTr: 'Hüseyin Korumtaş Studio',
    period: 'Active Practice',
    periodTr: 'Aktif Çalışma Alanı',
    location: 'Türkiye / Remote',
    description:
      'Developing commercial sonic identities, brand jingles, campaign narratives, and multi-channel launch direction for tech and consumer brands.',
    descriptionTr:
      'Teknoloji ve tüketici markaları için ticari jingle, işitsel marka kimliği, kampanya anlatımı ve çok kanallı lansman kurgusu geliştiriyorum.',
    achievements: [
      'Composed and produced the commercial jingle and mnemonic sonic signature for Casper Excalibur.',
      'Structured campaign presentation decks and audiovisual rhythm direction uniting sound, copy, and screen presence.',
    ],
    achievementsTr: [
      'Casper Excalibur için ticari kampanya jingle’ı ve 3 saniyelik akılda kalıcı işitsel marka imzasını besteledim ve ürettim.',
      'Ses, metin ve görsel ritmi birleştiren lansman sunumları ve çok kanallı kampanya kurguları hazırladım.',
    ],
    technologies: ['Commercial Jingle', 'Sonic Branding', 'Campaign Direction', 'Broadcast Loudness'],
    type: 'work',
  },
  {
    id: 'exp-software-web',
    role: 'Software & Interactive Web Experiences',
    roleTr: 'Yazılım & Etkileşimli Web Deneyimleri',
    company: 'Hüseyin Korumtaş Studio',
    companyTr: 'Hüseyin Korumtaş Studio',
    period: 'Active Practice',
    periodTr: 'Aktif Çalışma Alanı',
    location: 'korumtas.com / GitHub (@strovem)',
    description:
      'Engineering tactile web applications, browser-native audio engines, and custom interactive interfaces using Next.js, TypeScript, and the Web Audio API.',
    descriptionTr:
      'Next.js, TypeScript ve Web Audio API kullanarak dokunsal web uygulamaları, tarayıcı tabanlı ses motorları ve etkileşimli arayüzler geliştiriyorum.',
    achievements: [
      'Built korumtas.com as a full macOS-inspired Web OS featuring window tiling, custom FFT beat detection, real-time Tape Warmth DSP, and deep linking.',
      'Designed responsive desktop and mobile flows with real SMTP + mailto hybrid messaging and automated unit test coverage.',
    ],
    achievementsTr: [
      'korumtas.com’u pencere yönetimi, özel FFT beat algılama, gerçek zamanlı Tape Warmth DSP ve derin bağlantılarla macOS tarzı bir Web OS olarak geliştirdim.',
      'Masaüstü ve mobil uyumlu arayüzler, hibrit SMTP + mailto iletişim akışı ve otomatik birim test kapsamı oluşturdum.',
    ],
    technologies: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Web Audio API', 'Zustand', 'Framer Motion'],
    type: 'work',
  },
  {
    id: 'exp-music-production',
    role: 'Music Production & Sound Design',
    roleTr: 'Müzik Prodüksiyonu & Ses Tasarımı',
    company: 'Hüseyin Korumtaş Studio',
    companyTr: 'Hüseyin Korumtaş Studio',
    period: '17 Original Works',
    periodTr: '17 Özgün Çalışma',
    location: 'Studio DAW / Analog & Digital',
    description:
      'Composing, arranging, mixing, and mastering original electronic tracks across Tech House, Bass House, UK Garage, Psytrance, Trap, Synthwave, Lo-Fi, and Drum & Bass.',
    descriptionTr:
      'Tech House, Bass House, UK Garage, Psytrance, Trap, Synthwave, Lo-Fi ve Drum & Bass türlerinde özgün elektronik parçalar besteliyor, miks ve mastering süreçlerini yürütüyorum.',
    achievements: [
      'Published a playable 17-track catalog inside Studio & Finder including "Tech House — I AM A LOVER", "Ethnic Garage", "Heard", "Dale Pa Bao", and "Liquid Horizon".',
      'Blends Middle Eastern acoustic textures with modern club low-end engineering and live-ready mastering chains.',
    ],
    achievementsTr: [
      'Studio ve Finder içinde dinlenebilir 17 parçalık katalog: "Tech House — I AM A LOVER", "Ethnic Garage", "Heard", "Dale Pa Bao", "Liquid Horizon" ve daha fazlası.',
      'Geleneksel akustik tınıları modern kulüp bas mühendisliği ve yüksek netlikte mastering zincirleriyle birleştiriyorum.',
    ],
    technologies: ['Ableton Live', 'Logic Pro', 'Synthesis', 'Mixing & Mastering', 'Sound Design'],
    type: 'award',
  },
];
