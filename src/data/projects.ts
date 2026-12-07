import { ProjectItem } from '@/types/os';
import { DEFAULT_SITE_URL, SOCIAL_LINKS } from '@/lib/siteConfig';

export const PROJECTS: ProjectItem[] = [
  {
    id: 'case-excalibur',
    title: 'Casper Excalibur — Commercial Jingle & Sonic Identity',
    titleTr: 'Casper Excalibur — Reklam Jingle’ı & İşitsel Kimlik',
    description:
      'Commercial jingle, mnemonic sonic logo, and high-impact post-production mix crafted for the Casper Excalibur gaming & performance campaign.',
    descriptionTr:
      'Casper Excalibur performans serisi için bestelenen ticari reklam jingle’ı, akılda kalıcı işitsel logo ve yüksek etkili post-prodüksiyon miksi.',
    category: 'web',
    discipline: 'advertising',
    relatedTrackId: 'track-excalibur',
    tags: ['Advertising', 'Brand Jingle', 'Sonic Identity', 'Commercial Mix'],
    role: 'Advertising & Audio Production',
    roleTr: 'Reklamcılık & Ses Prodüksiyonu',
    date: '2026',
    featured: true,
    color: '#EAB308',
    highlights: [
      'High-recall 3-second mnemonic signature built for TV, YouTube, and digital campaigns',
      'Cinematic percussion and analog synth textures tailored to hardware performance positioning',
      'Broadcast loudness calibration ready for multi-platform commercial delivery',
    ],
    highlightsTr: [
      'TV, YouTube ve dijital reklamlar için akılda kalıcı 3 saniyelik işitsel marka imzası',
      'Performans konumlandırmasını güçlendiren sinematik perküsyon ve analog synth katmanları',
      'Çoklu yayın platformlarına uygun broadcast ses şiddeti (LUFS) kalibrasyonu',
    ],
  },
  {
    id: 'case-macos-portfolio',
    title: 'korumtas.com — Interactive macOS Web OS & Audio Engine',
    titleTr: 'korumtas.com — Etkileşimli macOS Web OS & Ses Motoru',
    description:
      'Custom browser operating system uniting Next.js 14, TypeScript, real-time Web Audio FFT beat detection, Tape Warmth DSP, and a full interactive DAW showcase.',
    descriptionTr:
      'Next.js 14, TypeScript, gerçek zamanlı Web Audio FFT beat algılama, Tape Warmth DSP ve etkileşimli stüdyo arayüzünü birleştiren özel web işletim sistemi.',
    category: 'web',
    discipline: 'software',
    demoUrl: DEFAULT_SITE_URL,
    githubUrl: SOCIAL_LINKS.github,
    tags: ['Next.js 14', 'TypeScript', 'Web Audio FFT', 'Interactive UI'],
    role: 'Software Engineering & UX',
    roleTr: 'Yazılım Geliştirme & UX',
    date: '2026',
    featured: true,
    color: '#0EA5E9',
    highlights: [
      'Custom spectral-flux kick & bass onset detector driving 60 FPS wallpaper shockwaves and ambient bubbles',
      'Draggable, resizable window manager with Stage Manager, Spotlight, deep-link URLs, and mobile sheet UX',
      'Hybrid Hosting SMTP + mailto contact backend with automated Node unit test coverage',
    ],
    highlightsTr: [
      '60 FPS duvar kağıdı şok dalgalarını ve baloncukları besleyen özel spectral-flux kick/bas algılayıcı',
      'Sürüklenebilir pencere yöneticisi, Stage Manager, Spotlight, derin bağlantılar ve mobil uyumlu deneyim',
      'Hosting SMTP + mailto hibrit iletişim altyapısı ve otomatik birim test kapsamı',
    ],
  },
  {
    id: 'case-tech-house',
    title: 'Tech House — "I AM A LOVER" & Club Catalog',
    titleTr: 'Tech House — "I AM A LOVER" & Kulüp Kataloğu',
    description:
      'Flagship 126 BPM vocal club record alongside 16 additional original tracks spanning Bass House, Electro, Trap, Synthwave, and Drum & Bass.',
    descriptionTr:
      '126 BPM vokal kulüp kaydı "I AM A LOVER" ile birlikte Bass House, Trap, Synthwave ve Drum & Bass türlerinde toplam 17 özgün parça.',
    category: 'experiments',
    discipline: 'music',
    relatedTrackId: 'track-tech-house-lover',
    tags: ['Tech House', 'Club Master', '17 Original Tracks', 'Sound Design'],
    role: 'Music Producer & Mixing Engineer',
    roleTr: 'Müzik Prodüktörü & Miks Mühendisi',
    date: '2026',
    featured: true,
    color: '#06B6D4',
    highlights: [
      'Driving TB-303 bassline, punchy kick/bass phase alignment, and vocal hook production',
      'Full 17-track playable catalog inside Studio.app with real-time FFT spectrum analyzer',
      'Includes club reworks ("Heard", "Kalabak Suyu Remix") and Latin crossover ("Dale Pa Bao")',
    ],
    highlightsTr: [
      'Sürükleyici TB-303 bas hattı, faz hizalı kick/bas dengesi ve karakteristik vokal hook kurgusu',
      'Studio.app içinde gerçek zamanlı FFT spektrum analizörüyle dinlenebilir 17 parçalık arşiv',
      '"Heard", "Kalabak Suyu Remix" ve "Dale Pa Bao" gibi farklı kulüp düzenlemeleri',
    ],
  },
  {
    id: 'case-ethnic-garage',
    title: 'Ethnic Garage & Tribal Psy — Cultural Fusion',
    titleTr: 'Ethnic Garage & Tribal Psy — Kültürel Sentez',
    description:
      'Cross-cultural electronic productions weaving Middle Eastern acoustic instrumentation (ney, saz) into 132 BPM UK Garage and 138 BPM Psytrance grooves.',
    descriptionTr:
      'Geleneksel Orta Doğu tınılarını (ney, saz) 132 BPM UK Garage ve 138 BPM Psytrance ritimleriyle buluşturan hibrit elektronik prodüksiyonlar.',
    category: 'opensource',
    discipline: 'music',
    relatedTrackId: 'track-ethnic-garage',
    tags: ['Ethnic Fusion', 'UK Garage', 'Psytrance', 'Sound Design'],
    role: 'Composer & Sound Designer',
    roleTr: 'Besteci & Ses Tasarımcısı',
    date: '2026',
    featured: false,
    color: '#8B5CF6',
    highlights: [
      'Organic folk motifs layered over tight 2-step syncopated percussion and rolling sub-bass',
      'Spatial reverberation and stereo staging crafted for both headphones and club rigs',
      'Playable directly in Studio alongside 15 other original audio works',
    ],
    highlightsTr: [
      'Organik akustik motiflerin 2-step senkoplu ritimler ve derin sub-bas hatlarıyla birleşimi',
      'Hem kulaklık hem kulüp ses sistemleri için tasarlanan uzamsal reverb ve stereo genişlik',
      'Diğer 15 özgün kayıtla birlikte Studio içinde anında önizlenebilir',
    ],
  },
];
