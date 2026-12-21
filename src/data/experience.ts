import { ExperienceItem } from '@/types/os';
import { PORTFOLIO_COPY } from '@/data/portfolioCopy';

export interface BilingualExperienceItem extends ExperienceItem {
  roleTr: string;
  companyTr: string;
  periodTr: string;
  descriptionTr: string;
  achievementsTr: string[];
}

export const EXPERIENCE: BilingualExperienceItem[] = [
  {
    id: 'exp-education-anadolu',
    role: 'Public Relations and Advertising (Final Year)',
    roleTr: 'Halkla İlişkiler ve Reklamcılık (Son Sınıf)',
    company: 'Anadolu University',
    companyTr: 'Anadolu Üniversitesi',
    period: 'Final Year',
    periodTr: 'Son Sınıf',
    location: 'Eskişehir, Türkiye',
    description: PORTFOLIO_COPY.en.finder.projects[0].body,
    descriptionTr: PORTFOLIO_COPY.tr.finder.projects[0].body,
    achievements: [
      'Uğur · Brand repositioning — Brand strategy and communications campaign (Graduation project).',
      'Casper Excalibur — Commercial jingle and sonic identity work.',
    ],
    achievementsTr: [
      'Uğur · Yeniden konumlandırma — Marka stratejisi ve iletişim kampanyası (Üniversite bitirme projesi).',
      'Casper Excalibur — Reklam jingle’ı ve işitsel marka kimliği çalışması.',
    ],
    technologies: ['Brand Strategy', 'Advertising', 'Communications', 'Commercial Jingle'],
    type: 'education',
  },
  {
    id: 'exp-location-sound-music',
    role: 'Location Sound & Electronic Music Production',
    roleTr: 'Set Sesi & Elektronik Müzik Prodüksiyonu',
    company: 'Film, Series & Studio',
    companyTr: 'Film, Dizi & Stüdyo',
    period: '17 Original Works',
    periodTr: '17 Özgün Çalışma',
    location: 'FL Studio / Set & Studio',
    description: 'Location sound work for film and series alongside original electronic music productions.',
    descriptionTr: 'Film ve dizi set sesi çalışmaları ile özgün elektronik müzik prodüksiyonları.',
    achievements: [
      PORTFOLIO_COPY.en.finder.projects[2].body,
      'Published a playable 17-track electronic catalog inside Studio & Finder including "Tech House — I AM A LOVER", "Ethnic Garage", "Heard", "Dale Pa Bao", and "Liquid Horizon".',
    ],
    achievementsTr: [
      PORTFOLIO_COPY.tr.finder.projects[2].body,
      'Studio ve Finder içinde dinlenebilir 17 parçalık elektronik müzik arşivi: "Tech House — I AM A LOVER", "Ethnic Garage", "Heard", "Dale Pa Bao", "Liquid Horizon" ve daha fazlası.',
    ],
    technologies: ['FL Studio', 'Location Sound', 'Electronic Music', 'Sound Design'],
    type: 'work',
  },
  {
    id: 'exp-software-web',
    role: 'AI & Interactive Software Projects',
    roleTr: 'Yapay Zekâ & Etkileşimli Yazılım Projeleri',
    company: 'korumtas.com & RobotReady',
    companyTr: 'korumtas.com & RobotReady',
    period: 'In Development & Live',
    periodTr: 'Geliştirme Aşamasında & Yayında',
    location: 'korumtas.com / GitHub (@strovem)',
    description: PORTFOLIO_COPY.en.finder.projects[1].body,
    descriptionTr: PORTFOLIO_COPY.tr.finder.projects[1].body,
    achievements: [
      'RobotReady — Street-level image analysis and route mapping tool for wheeled robots (In development).',
      'korumtas.com — Interactive macOS Web OS built with Next.js 14, TypeScript, and Web Audio FFT.',
    ],
    achievementsTr: [
      'RobotReady — Tekerlekli robotlar için sokak görüntüsü analizi ve haritalama aracı (Geliştirme aşamasında).',
      'korumtas.com — Next.js 14, TypeScript ve Web Audio FFT ile geliştirilen etkileşimli macOS Web OS portfolyosu.',
    ],
    technologies: ['AI & Mapping', 'Next.js 14', 'TypeScript', 'Tailwind CSS', 'Web Audio API'],
    type: 'work',
  },
];
