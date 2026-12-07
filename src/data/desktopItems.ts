import { DesktopCardItem } from '@/types/os';
import { ORIGINAL_TRACKS } from '@/data/music';

const TRACK_COUNT = ORIGINAL_TRACKS.length;

export const DESKTOP_ITEMS: DesktopCardItem[] = [
  {
    id: 'readme',
    type: 'readme',
    title: 'README.md',
    subtitle: 'Hüseyin Korumtaş 👋',
    content:
      'Reklamcılık, yazılım ve müzik prodüksiyonu kesişiminde marka jingle’ları, etkileşimli web deneyimleri ve özgün ses dünyaları üretiyorum.',
    targetAppId: 'notes',
    defaultPosition: { x: 50, y: 70 },
    rotation: -1.5,
    metadata: {
      author: 'Hüseyin Korumtaş',
      lines: [
        '📣 Reklamcılık & Yaratıcı Yapım',
        '💻 Yazılım & Etkileşimli Web',
        '🎵 Müzik Prodüksiyonu & Ses Tasarımı',
      ],
    },
  },
  {
    id: 'message-bubble',
    type: 'message',
    title: 'Messages',
    subtitle: 'Hüseyin Korumtaş',
    targetAppId: 'messages',
    defaultPosition: { x: 330, y: 75 },
    rotation: 1.5,
    metadata: {
      sender: 'Hüseyin Korumtaş',
      handle: 'Reklam · Yazılım · Prodüksiyon',
      bubbles: [
        {
          text: 'Merhaba! Yaratıcı çalışma alanıma hoş geldin. 👋\nReklam müziği, jingle, yazılım veya ses prodüksiyonu için doğrudan yazabilirsin.',
          isSender: false,
        },
        {
          text: 'Mesajlar doğrudan korumtashuseyin@gmail.com adresime iletilir veya tek tıkla e-posta taslağı açar.',
          isSender: false,
        },
      ],
    },
  },
  {
    id: 'my-musics-folder',
    type: 'folder',
    title: 'My Music',
    subtitle: `${TRACK_COUNT} items`,
    targetAppId: 'finder',
    defaultPosition: { x: 660, y: 65 },
    rotation: 0,
    metadata: {
      tag: 'FOLDER',
      itemCount: TRACK_COUNT,
      section: 'music',
    },
  },
  {
    id: 'cosmic-calendar-widget',
    type: 'numerology',
    title: 'Numerology Calendar',
    subtitle: 'Cosmic Numbers & Astrology',
    alignRight: true,
    rightOffset: 24,
    defaultPosition: { x: 0, y: 70 },
    rotation: 0,
    metadata: {
      tag: 'CALENDAR',
      version: 'v1.0',
    },
  },
];
