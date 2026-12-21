import { DesktopCardItem } from '@/types/os';
import { ORIGINAL_TRACKS } from '@/data/music';
import { PORTFOLIO_COPY } from '@/data/portfolioCopy';

const TRACK_COUNT = ORIGINAL_TRACKS.length;

export const DESKTOP_ITEMS: DesktopCardItem[] = [
  {
    id: 'readme',
    type: 'readme',
    title: 'README.md',
    subtitle: PORTFOLIO_COPY.tr.desktopReadme.heading,
    content: PORTFOLIO_COPY.tr.desktopReadme.body,
    targetAppId: 'notes',
    defaultPosition: { x: 50, y: 70 },
    rotation: -1.5,
    metadata: {
      author: 'Hüseyin Korumtaş',
    },
  },
  {
    id: 'message-bubble',
    type: 'message',
    title: 'Messages',
    subtitle: 'Hüseyin Korumtaş',
    targetAppId: 'messages',
    defaultPosition: { x: 390, y: 75 },
    rotation: 1.5,
    metadata: {
      sender: 'Hüseyin Korumtaş',
      handle: PORTFOLIO_COPY.tr.shortDisciplines,
      bubbles: [
        {
          text: PORTFOLIO_COPY.tr.messagesContact.desktopCardGreeting,
          isSender: false,
        },
        {
          text: PORTFOLIO_COPY.tr.messagesContact.desktopCardBody,
          isSender: false,
        },
      ],
    },
  },
  {
    id: 'my-musics-folder',
    type: 'folder',
    title: PORTFOLIO_COPY.tr.music.title,
    subtitle: `${TRACK_COUNT} items`,
    targetAppId: 'finder',
    defaultPosition: { x: 705, y: 65 },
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
