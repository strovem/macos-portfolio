'use client';

import React, { useState, useMemo, useContext, useEffect } from 'react';
import {
  Clock,
  Download,
  Monitor,
  FileText,
  Music2,
  Layers,
  Trash2,
  PanelLeft,
  LayoutGrid,
  List,
  Columns3,
  ArrowUpDown,
  Search,
  ChevronDown,
  X,
  ExternalLink,
  Play,
  Pause,
  Volume2,
  Folder,
  ArrowUpRight,
  Eye,
  Share2,
} from 'lucide-react';
import { TrafficLights } from '@/components/window/TrafficLights';
import { WindowContext } from '@/components/window/Window';
import { useWindowStore } from '@/stores/useWindowStore';
import { useAudioStore } from '@/stores/useAudioStore';
import { useSpotlightStore } from '@/stores/useSpotlightStore';
import { useMissionControlStore } from '@/stores/useMissionControlStore';
import { useContextMenuStore } from '@/stores/useContextMenuStore';
import { useLockStore } from '@/stores/useLockStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useOverlayStore } from '@/stores/useOverlayStore';
import { useContextMenu } from '@/components/os/ContextMenu';
import { ORIGINAL_TRACKS, MusicTrack } from '@/data/music';
import { getPortfolioCopy } from '@/data/portfolioCopy';
import { AppId } from '@/types/os';
import { FinderQuickLookModal } from './FinderQuickLookModal';
import { playTrashSound, playDropSnapSound, playTrashCrumpleSound, playWindowCloseSound } from '@/utils/soundEffects';
import { useDragStore } from '@/stores/useDragStore';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { useTrashStore } from '@/stores/useTrashStore';
import { copyPortfolioDeepLink } from '@/hooks/useUrlDeepLink';

type SidebarSection =
  | 'recents'
  | 'downloads'
  | 'desktop'
  | 'documents'
  | 'music'
  | 'applications'
  | 'trash';

type ViewMode = 'grid' | 'list' | 'columns';

export interface FinderFileItem {
  id: string;
  name: string;
  subtitle?: string;
  dateModified: string;
  size: string;
  kind: string;
  isMarkdown?: boolean;
  content?: string;
  italicTerms?: readonly string[];
  category?: string;
  tags?: string[];
  track?: MusicTrack;
  externalUrl?: string;
  externalUrlLabel?: string;
  targetSection?: SidebarSection;
  targetAppId?: AppId;
}

const EXCALIBUR_TRACK = ORIGINAL_TRACKS.find((t) => t.id === 'track-excalibur');

function getLocalizedFinderFiles(language: 'tr' | 'en') {
  const copy = getPortfolioCopy(language);
  const isTr = language === 'tr';

  const selectedProjectFiles: FinderFileItem[] = [
    ...copy.finder.projects.map((project) => {
      const linkedTrack = project.relatedTrackId
        ? ORIGINAL_TRACKS.find((t) => t.id === project.relatedTrackId)
        : undefined;
      return {
        id: project.id,
        name: project.title,
        subtitle: project.subtitle,
        dateModified: project.date,
        size: linkedTrack ? linkedTrack.fileSize : isTr ? 'Proje' : 'Project',
        kind: project.category || (isTr ? 'Proje özeti' : 'Project brief'),
        category: project.category || copy.finder.selectedProjectsTitle,
        tags: [...project.tags],
        content: project.body,
        italicTerms: project.italicTerms,
        track: linkedTrack,
        externalUrl: project.externalUrl,
        externalUrlLabel: project.externalUrlLabel,
      };
    }),
    {
      id: 'casper-excalibur',
      name: 'Casper Excalibur',
      subtitle: isTr
        ? 'Reklam jingle’ı ve işitsel kimlik'
        : 'Commercial jingle and sonic identity',
      dateModified: '2026',
      size: EXCALIBUR_TRACK?.fileSize || '2.8 MB',
      kind: isTr ? 'Reklam müziği' : 'Commercial audio',
      category: isTr ? 'Reklamcılık' : 'Advertising',
      tags: isTr ? ['Reklam', 'Jingle', 'Ses'] : ['Advertising', 'Jingle', 'Audio'],
      content: isTr
        ? 'Casper Excalibur performans serisi için bestelenen ticari reklam jingle’ı, akılda kalıcı işitsel logo ve post-prodüksiyon miksi.'
        : 'Commercial jingle, mnemonic sonic logo, and post-production mix crafted for the Casper Excalibur campaign.',
      track: EXCALIBUR_TRACK,
    },
    {
      id: 'korumtas-web-os',
      name: 'korumtas.com',
      subtitle: isTr ? 'Etkileşimli macOS Web OS' : 'Interactive macOS Web OS',
      dateModified: '2026',
      size: isTr ? 'Web uygulaması' : 'Web app',
      kind: isTr ? 'Yazılım projesi' : 'Software project',
      category: isTr ? 'Yazılım' : 'Software',
      tags: ['Next.js 14', 'TypeScript', 'Web Audio'],
      content: isTr
        ? 'Next.js 14, TypeScript ve gerçek zamanlı Web Audio FFT ile geliştirilen macOS tarzı kişisel portfolyo arayüzü.'
        : 'Personal macOS-style portfolio built with Next.js 14, TypeScript, and real-time Web Audio FFT.',
      targetAppId: 'safari',
    },
  ];

  const recentsFiles: FinderFileItem[] = selectedProjectFiles.slice(0, 3);

  const downloadsFiles: FinderFileItem[] = [
    {
      id: 'dl-readme',
      name: 'README.md',
      subtitle: copy.desktopReadme.heading,
      dateModified: '2026',
      size: '4 KB',
      kind: isTr ? 'Metin belgesi' : 'Text document',
      isMarkdown: true,
      category: copy.brand,
      content: `${copy.desktopReadme.heading}\n\n${copy.desktopReadme.body}`,
    },
    {
      id: 'dl-contact',
      name: isTr ? 'İletişim.txt' : 'Contact.txt',
      subtitle: copy.messagesContact.email,
      dateModified: '2026',
      size: '2 KB',
      kind: isTr ? 'Metin belgesi' : 'Text document',
      category: copy.messagesContact.title,
      content: `${copy.messagesContact.body}\n\n${copy.messagesContact.email}`,
      targetAppId: 'messages',
    },
  ];

  const desktopFiles: FinderFileItem[] = [
    {
      id: 'dt-my-musics',
      name: copy.music.title,
      dateModified: '2026',
      size: isTr ? `${ORIGINAL_TRACKS.length} parça` : `${ORIGINAL_TRACKS.length} items`,
      kind: 'Folder',
      targetSection: 'music',
    },
    {
      id: 'dt1',
      name: 'README.md',
      subtitle: copy.desktopReadme.heading,
      dateModified: '2026',
      size: '4 KB',
      kind: isTr ? 'Metin belgesi' : 'Text document',
      isMarkdown: true,
      category: copy.brand,
      content: `${copy.desktopReadme.heading}\n\n${copy.desktopReadme.body}`,
    },
    {
      id: 'dt2',
      name: 'Messages.app',
      dateModified: '2026',
      size: '4.8 MB',
      kind: 'Application',
      targetAppId: 'messages',
    },
  ];

  const applicationsFiles: FinderFileItem[] = [
    {
      id: 'app-studio',
      name: 'Studio.app',
      subtitle: copy.music.title,
      dateModified: '2026',
      size: '148 MB',
      kind: 'Application',
      targetAppId: 'studio',
      category: copy.music.title,
      tags: ['FL Studio', 'DAW', 'Web Audio'],
      content: copy.music.body,
    },
    {
      id: 'app-tone-gen',
      name: 'Tone Generator.app',
      dateModified: '2026',
      size: '6.4 MB',
      kind: 'Application',
      targetAppId: 'tonegenerator',
      category: isTr ? 'Ses osilatörü' : 'Audio oscillator',
      tags: ['Sine Wave', 'Web Audio', 'Oscillator'],
      content: isTr
        ? 'Tone Generator — Web Audio API ile çalışan saf sinüs dalgası frekans üreticisi (20 Hz — 20.000 Hz).'
        : 'Tone Generator — Real-time pure sine wave tone generator powered by the Web Audio API (20 Hz — 20,000 Hz).',
    },
    {
      id: 'app1',
      name: 'Safari.app',
      dateModified: '2026',
      size: '32 MB',
      kind: 'Application',
      targetAppId: 'safari',
    },
    {
      id: 'app2',
      name: 'Messages.app',
      dateModified: '2026',
      size: '18 MB',
      kind: 'Application',
      targetAppId: 'messages',
    },
    {
      id: 'app3',
      name: 'Notes.app',
      dateModified: '2026',
      size: '14 MB',
      kind: 'Application',
      targetAppId: 'notes',
    },
    {
      id: 'app4',
      name: 'Terminal.app',
      dateModified: '2026',
      size: '8 MB',
      kind: 'Application',
      targetAppId: 'terminal',
    },
    {
      id: 'app5',
      name: 'Settings.app',
      dateModified: '2026',
      size: '12 MB',
      kind: 'Application',
      targetAppId: 'settings',
    },
    {
      id: 'app6',
      name: 'PowerPoint.app',
      dateModified: '2026',
      size: '46 MB',
      kind: 'Application',
      targetAppId: 'powerpoint',
    },
    {
      id: 'app7',
      name: 'Photos.app',
      dateModified: '2026',
      size: '28 MB',
      kind: 'Application',
      targetAppId: 'photos',
    },
  ];

  return {
    selectedProjectFiles,
    recentsFiles,
    downloadsFiles,
    desktopFiles,
    applicationsFiles,
  };
}

const MUSIC_FILES: FinderFileItem[] = ORIGINAL_TRACKS.map((t) => ({
  id: t.id,
  name: t.src ? t.src.replace('/music/', '') : `${t.title}.mp3`,
  dateModified: t.year,
  size: t.fileSize,
  kind: t.src?.endsWith('.wav') ? 'WAV audio' : 'MP3 audio',
  category: t.genre,
  tags: [`${t.bpm} BPM`, t.genre, t.year],
  content: `${t.title} — Hüseyin Korumtaş\n${t.album} (${t.year}) · ${t.bpm} BPM · ${t.genre}\n\n${t.description}`,
  track: t,
}));

// Red folded document icon matching the screenshot
const RedDocIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className="w-4 h-4 text-[#EF4444] shrink-0"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="14" y2="17" />
  </svg>
);

export const FinderApp: React.FC = () => {
  const windowContext = useContext(WindowContext);
  const openWindow = useWindowStore((state) => state.openWindow);
  const language = useSettingsStore((state) => state.language);

  const currentTrack = useAudioStore((state) => state.currentTrack);
  const isAudioPlaying = useAudioStore((state) => state.isPlaying);
  const playTrack = useAudioStore((state) => state.playTrack);
  const togglePlay = useAudioStore((state) => state.togglePlay);
  const trashItems = useTrashStore((state) => state.items);
  const emptyTrash = useTrashStore((state) => state.emptyTrash);

  const finderSection = useWindowStore((state) => state.finderSection);
  const [activeSection, setActiveSection] = useState<SidebarSection>(finderSection || 'desktop');
  const copy = getPortfolioCopy(language);
  const localizedFiles = useMemo(() => getLocalizedFinderFiles(language), [language]);

  useEffect(() => {
    if (finderSection) {
      setActiveSection(finderSection);
      if (finderSection === 'music') {
        setSelectedFileId(ORIGINAL_TRACKS[0]?.id || 'track-excalibur');
      } else if (finderSection === 'documents') {
        setSelectedFileId('ugur');
      } else if (finderSection === 'desktop') {
        setSelectedFileId('dt-my-musics');
      }
    }
  }, [finderSection]);
  const [selectedFileId, setSelectedFileId] = useState<string>('dt-my-musics');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>('default');
  const [quickLookFileId, setQuickLookFileId] = useState<string | null>(null);

  const { handleContextMenu } = useContextMenu();
  const openSpotlight = useSpotlightStore((state) => state.openSpotlight);

  const startDrag = useDragStore((state) => state.startDrag);
  const updateCursor = useDragStore((state) => state.updateCursor);
  const setHoverTarget = useDragStore((state) => state.setHoverTarget);
  const endDrag = useDragStore((state) => state.endDrag);
  const pushNotification = useNotificationStore((state) => state.pushNotification);

  const handleOpenFile = (file: FinderFileItem) => {
    if (file.kind === 'Folder' || file.targetSection) {
      selectSection(file.targetSection || 'music');
      return;
    }
    if (file.targetAppId && !file.content) {
      openWindow(file.targetAppId);
      return;
    }
    setQuickLookFileId(file.id);
    if (file.track && !(isAudioPlaying && currentTrack?.id === file.track.id)) {
      playTrack(file.track);
    }
  };

  const handleFilePointerDown = (e: React.PointerEvent, file: FinderFileItem) => {
    if (e.button !== 0) return;
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let draggingInitiated = false;

    const handlePointerMove = (moveEvt: PointerEvent) => {
      const dist = Math.hypot(moveEvt.clientX - startX, moveEvt.clientY - startY);
      if (!draggingInitiated && dist > 5) {
        draggingInitiated = true;
        startDrag(
          {
            type: file.track ? 'music-track' : 'file',
            id: file.id,
            title: file.name,
            track: file.track,
            fileName: file.name,
          },
          { x: moveEvt.clientX, y: moveEvt.clientY }
        );
      }

      if (draggingInitiated) {
        updateCursor({ x: moveEvt.clientX, y: moveEvt.clientY });
        const el = document.elementFromPoint(moveEvt.clientX, moveEvt.clientY);
        const rawDropZone = el?.closest('[data-drop-zone]')?.getAttribute('data-drop-zone') as
          | 'studio'
          | 'trash'
          | 'notch'
          | null;
        const dropZone = rawDropZone === 'notch' && !file.track ? null : rawDropZone;
        setHoverTarget(dropZone);
      }
    };

    const handlePointerUp = (upEvt: PointerEvent) => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);

      if (draggingInitiated) {
        const el = document.elementFromPoint(upEvt.clientX, upEvt.clientY);
        const dropZone = el?.closest('[data-drop-zone]')?.getAttribute('data-drop-zone');

        if (dropZone === 'studio') {
          playDropSnapSound();
          if (file.track) {
            playTrack(file.track);
          }
          openWindow('studio');
          pushNotification({
            title: 'Studio DAW',
            message:
              language === 'tr'
                ? `"${file.name}" Studio'ya yüklendi ve çalınıyor.`
                : `Loaded "${file.name}" into Studio.`,
            appId: 'studio',
            duration: 4000,
          });
        } else if (dropZone === 'notch' && file.track) {
          playDropSnapSound();
          playTrack(file.track);
          pushNotification({
            title: 'Dynamic Notch',
            message:
              language === 'tr'
                ? `"${file.name}" Çentik'te oynatılıyor.`
                : `Playing "${file.name}" on Dynamic Notch.`,
            appId: 'studio',
            duration: 4000,
          });
        } else if (dropZone === 'trash') {
          playTrashCrumpleSound();
          pushNotification({
            title: language === 'tr' ? 'Çöp Sepeti' : 'Trash',
            message:
              language === 'tr'
                ? `"${file.name}" çöp sepetine taşındı.`
                : `Moved "${file.name}" to Trash.`,
            appId: 'trash',
            duration: 3500,
          });
        }
        endDrag();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const onFileContextMenu = (e: React.MouseEvent, file: FinderFileItem) => {
    setSelectedFileId(file.id);
    handleContextMenu(e, [
      {
        label: language === 'tr' ? 'Hızlı Bakış (Space)' : 'Quick Look (Space)',
        shortcut: 'Space',
        icon: <Eye className="w-3.5 h-3.5 text-blue-500" />,
        onClick: () => {
          setQuickLookFileId(file.id);
        },
      },
      {
        label:
          file.kind === 'Folder'
            ? language === 'tr'
              ? 'Klasörü Aç'
              : 'Open Folder'
            : file.kind === 'Application'
            ? language === 'tr'
              ? 'Uygulamayı Aç'
              : 'Open Application'
            : file.track
            ? language === 'tr'
              ? 'Parçayı Çal'
              : 'Play Track'
            : language === 'tr'
            ? 'Aç'
            : 'Open',
        shortcut: '↵',
        icon: <ExternalLink className="w-3.5 h-3.5 text-slate-500" />,
        onClick: () => handleOpenFile(file),
      },
      { separator: true },
      {
        label: language === 'tr' ? 'Spotlight Ara...' : 'Search Spotlight...',
        shortcut: '⌘K',
        icon: <Search className="w-3.5 h-3.5 text-slate-400" />,
        onClick: openSpotlight,
      },
    ]);
  };

  // Auto-close sidebar on mobile viewports so files are immediately visible full-width
  useEffect(() => {
    if (windowContext?.isMobile) {
      setIsSidebarOpen(false);
    }
  }, [windowContext?.isMobile]);

  const selectSection = (sec: SidebarSection, defaultFileId = '') => {
    setActiveSection(sec);
    setSelectedFileId(defaultFileId);
    if (windowContext?.isMobile) {
      setIsSidebarOpen(false);
    }
  };

  // Retrieve files for the active section
  const sectionFiles = useMemo<FinderFileItem[]>(() => {
    switch (activeSection) {
      case 'recents':
        return localizedFiles.recentsFiles;
      case 'downloads':
        return localizedFiles.downloadsFiles;
      case 'desktop':
        return localizedFiles.desktopFiles;
      case 'documents':
        return localizedFiles.selectedProjectFiles;
      case 'music':
        return MUSIC_FILES;
      case 'applications':
        return localizedFiles.applicationsFiles;
      case 'trash':
        return trashItems;
      default:
        return localizedFiles.selectedProjectFiles;
    }
  }, [activeSection, localizedFiles, trashItems]);

  const quickLookFile = useMemo(() => {
    if (!quickLookFileId) return null;
    const allKnown = [
      ...localizedFiles.selectedProjectFiles,
      ...localizedFiles.downloadsFiles,
      ...localizedFiles.desktopFiles,
      ...localizedFiles.applicationsFiles,
      ...MUSIC_FILES,
      ...trashItems,
    ];
    return allKnown.find((f) => f.id === quickLookFileId) || null;
  }, [quickLookFileId, localizedFiles, trashItems]);

  // Filter & sort files
  const displayedFiles = useMemo(() => {
    let result = sectionFiles;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          (f.subtitle && f.subtitle.toLowerCase().includes(q)) ||
          f.kind.toLowerCase().includes(q) ||
          f.size.toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'default') {
      return result;
    }

    return [...result].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [sectionFiles, searchQuery, sortOrder]);

  const selectedFile = useMemo(() => {
    return displayedFiles.find((f) => f.id === selectedFileId) || null;
  }, [displayedFiles, selectedFileId]);

  // Active-window-scoped Space bar listener for unified Quick Look
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!windowContext?.isActive) return;
      const target = e.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) {
        return;
      }

      const lockState = useLockStore.getState();
      if (lockState.isLocked || lockState.isSleeping) return;
      if (useSpotlightStore.getState().isOpen) return;
      if (useMissionControlStore.getState().isOpen) return;
      if (useNotificationStore.getState().isCenterOpen) return;
      if (useContextMenuStore.getState().isOpen) return;
      if (useOverlayStore.getState().activePopover !== null) return;

      if (e.code === 'Space') {
        if (quickLookFile) {
          e.preventDefault();
          playWindowCloseSound();
          setQuickLookFileId(null);
        } else if (selectedFile) {
          e.preventDefault();
          setQuickLookFileId(selectedFile.id);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [windowContext?.isActive, quickLookFile, selectedFile]);

  // Capitalized section title
  const currentTitle = useMemo(() => {
    switch (activeSection) {
      case 'recents':
        return language === 'tr' ? 'Son Kullanılanlar' : 'Recents';
      case 'downloads':
        return language === 'tr' ? 'İndirilenler' : 'Downloads';
      case 'desktop':
        return language === 'tr' ? 'Masaüstü' : 'Desktop';
      case 'documents':
        return copy.finder.selectedProjectsTitle;
      case 'music':
        return copy.music.title;
      case 'applications':
        return language === 'tr' ? 'Uygulamalar' : 'Applications';
      case 'trash':
        return language === 'tr' ? 'Çöp Sepeti' : 'Trash';
    }
  }, [activeSection, language, copy.finder.selectedProjectsTitle, copy.music.title]);

  // Drag & double-click handlers for window top bars
  const handleDragPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, a, tr')) {
      return;
    }
    windowContext?.onFocus?.();
    windowContext?.dragControls?.start(e);
  };

  const handleHeaderDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (windowContext?.isMobile) return;
    if ((e.target as HTMLElement).closest('button, input, a, tr')) {
      return;
    }
    windowContext?.onMaximize?.();
  };

  return (
    <div className="flex h-full w-full bg-[#FAFAFA] dark:bg-[#181818] text-slate-800 dark:text-neutral-100 select-none overflow-hidden font-sans">
      {/* 1. Left Sidebar */}
      {isSidebarOpen && (
        <aside className="w-full sm:w-48 shrink-0 bg-[#F4F4F5]/95 dark:bg-[#202020]/95 border-r border-black/[0.06] dark:border-white/[0.06] flex flex-col justify-between backdrop-blur-xl z-20">
          <div>
            {/* Top Bar of Sidebar: Traffic Lights & Sidebar Toggle */}
            <div
              onPointerDown={handleDragPointerDown}
              onDoubleClick={handleHeaderDoubleClick}
              className="h-12 px-3.5 flex items-center justify-between cursor-default"
            >
              {!windowContext?.isMobile ? (
                <TrafficLights
                  onClose={windowContext?.onClose}
                  onMinimize={windowContext?.onMinimize}
                  onMaximize={windowContext?.onMaximize}
                  onTile={windowContext?.onTile}
                  tilePosition={windowContext?.tilePosition}
                  isMaximized={windowContext?.isMaximized}
                  isActive={windowContext?.isActive}
                />
              ) : (
                <span className="text-xs font-semibold text-slate-700 dark:text-neutral-200">
                  Finder
                </span>
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  title={language === 'tr' ? 'Kenar Çubuğunu Gizle' : 'Hide Sidebar'}
                >
                  <PanelLeft className="w-3.5 h-3.5" />
                </button>
                {windowContext?.isMobile && windowContext.onClose && (
                  <button
                    type="button"
                    onClick={windowContext.onClose}
                    className="px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[11px] font-medium text-slate-700 dark:text-neutral-200"
                  >
                    {language === 'tr' ? 'Kapat' : 'Done'}
                  </button>
                )}
              </div>
            </div>

            {/* Navigation Sections */}
            <div className="px-2 py-1 flex flex-col gap-3">
              {/* Recents */}
              <div>
                <button
                  type="button"
                  onClick={() => selectSection('recents')}
                  className={`flex items-center gap-2 w-full px-2 py-1 rounded-md text-xs font-normal transition-colors ${
                    activeSection === 'recents'
                      ? 'bg-[#E4E4E7] dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                      : 'text-slate-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{language === 'tr' ? 'Son Kullanılanlar' : 'Recents'}</span>
                </button>
              </div>

              {/* Favorites */}
              <div>
                <div className="text-[11px] font-medium text-slate-400 dark:text-neutral-500 px-2 mb-1">
                  {language === 'tr' ? 'Favoriler' : 'Favorites'}
                </div>
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => selectSection('downloads')}
                    className={`flex items-center gap-2 w-full px-2 py-1 rounded-md text-xs transition-colors ${
                      activeSection === 'downloads'
                        ? 'bg-[#E4E4E7] dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>{language === 'tr' ? 'İndirilenler' : 'Downloads'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectSection('desktop')}
                    className={`flex items-center gap-2 w-full px-2 py-1 rounded-md text-xs transition-colors ${
                      activeSection === 'desktop'
                        ? 'bg-[#E4E4E7] dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5 text-slate-500" />
                    <span>{language === 'tr' ? 'Masaüstü' : 'Desktop'}</span>
                  </button>

                  {/* Documents / Selected projects */}
                  <button
                    type="button"
                    onClick={() => selectSection('documents', 'ugur')}
                    className={`flex items-center gap-2 w-full px-2 py-1 rounded-md text-xs transition-colors ${
                      activeSection === 'documents'
                        ? 'bg-[#E2E8F0] dark:bg-[#007AFF]/20 text-[#0066CC] dark:text-[#38BDF8] font-medium'
                        : 'text-slate-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <FileText
                      className={`w-3.5 h-3.5 ${
                        activeSection === 'documents'
                          ? 'text-[#0066CC] dark:text-[#38BDF8]'
                          : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{copy.finder.selectedProjectsTitle}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectSection('music')}
                    className={`flex items-center gap-2 w-full px-2 py-1 rounded-md text-xs transition-colors ${
                      activeSection === 'music'
                        ? 'bg-[#E4E4E7] dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <Music2 className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate">{copy.music.title}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectSection('applications')}
                    className={`flex items-center gap-2 w-full px-2 py-1 rounded-md text-xs transition-colors ${
                      activeSection === 'applications'
                        ? 'bg-[#E4E4E7] dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-slate-500" />
                    <span>{language === 'tr' ? 'Uygulamalar' : 'Applications'}</span>
                  </button>
                </div>
              </div>

              {/* Locations */}
              <div>
                <div className="text-[11px] font-medium text-slate-400 dark:text-neutral-500 px-2 mb-1">
                  {language === 'tr' ? 'Konumlar' : 'Locations'}
                </div>
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => selectSection('trash')}
                    className={`flex items-center justify-between gap-2 w-full px-2 py-1 rounded-md text-xs transition-colors ${
                      activeSection === 'trash'
                        ? 'bg-[#E4E4E7] dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>{language === 'tr' ? 'Çöp Sepeti' : 'Trash'}</span>
                    </span>
                    {trashItems.length > 0 && (
                      <span className="text-[10px] font-mono text-slate-400">{trashItems.length}</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 text-[10px] text-slate-400 font-mono text-center opacity-70">
            Macintosh HD
          </div>
        </aside>
      )}

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-white dark:bg-[#1E1E1E]">
        {/* Top Header / Toolbar */}
        <div
          onPointerDown={handleDragPointerDown}
          onDoubleClick={handleHeaderDoubleClick}
          className="h-[52px] px-3 sm:px-6 flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.06] bg-white/90 dark:bg-[#1E1E1E]/90 backdrop-blur-md shrink-0 cursor-default gap-2"
        >
          {/* Left: Folder Title & Optional Toggle if Sidebar is closed */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {!isSidebarOpen && (
              <div className="flex items-center gap-2 mr-1 sm:mr-2 shrink-0">
                {!windowContext?.isMobile && (
                  <TrafficLights
                    onClose={windowContext?.onClose}
                    onMinimize={windowContext?.onMinimize}
                    onMaximize={windowContext?.onMaximize}
                    onTile={windowContext?.onTile}
                    tilePosition={windowContext?.tilePosition}
                    isMaximized={windowContext?.isMaximized}
                    isActive={windowContext?.isActive}
                  />
                )}
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  title={language === 'tr' ? 'Kenar Çubuğunu Göster' : 'Show Sidebar'}
                >
                  <PanelLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {currentTitle}
            </h1>
          </div>

          {/* Right Toolbar Controls: View Switcher, Sort, Search */}
          <div className="flex items-center gap-2.5">
            {/* View Mode Switcher Pill */}
            <div className="flex items-center p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/80 border border-black/[0.04] dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-neutral-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
                title="Icons"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-all ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-neutral-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
                title="List"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('columns')}
                className={`p-1.5 rounded-md transition-all ${
                  viewMode === 'columns'
                    ? 'bg-white dark:bg-neutral-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
                title="Columns"
              >
                <Columns3 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Sort Pill */}
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
              }
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/80 border border-black/[0.04] dark:border-white/[0.06] text-slate-600 dark:text-neutral-300 text-xs font-medium hover:bg-neutral-200/60 dark:hover:bg-neutral-700 transition-colors"
              title={language === 'tr' ? 'Sırala' : 'Sort items'}
            >
              <ArrowUpDown className="w-3 h-3 text-slate-600 dark:text-neutral-300" />
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </button>

            {/* Quick Look Preview Button */}
            <button
              type="button"
              onClick={() => {
                if (selectedFile) {
                  setQuickLookFileId(selectedFile.id);
                }
              }}
              disabled={!selectedFile}
              className={`p-1.5 px-2 rounded-lg border transition-all flex items-center gap-1.5 ${
                selectedFile
                  ? 'bg-neutral-100 dark:bg-neutral-800/80 border-black/[0.04] dark:border-white/[0.06] text-slate-700 dark:text-neutral-200 hover:bg-neutral-200/80 dark:hover:bg-neutral-700 cursor-pointer shadow-2xs'
                  : 'opacity-40 cursor-not-allowed text-slate-400 border-transparent'
              }`}
              title={language === 'tr' ? 'Hızlı Bakış (Space)' : 'Quick Look (Space)'}
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium hidden sm:inline">
                {language === 'tr' ? 'Önizle' : 'Preview'}
              </span>
            </button>

            {/* Search Button / Input */}
            <div className="relative flex items-center">
              {isSearchOpen ? (
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="w-40 h-8 pl-8 pr-7 text-xs rounded-full bg-neutral-100 dark:bg-neutral-800 text-slate-800 dark:text-white border border-black/5 dark:border-white/5 focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setIsSearchOpen(false);
                    }}
                    className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800/80 border border-black/[0.04] dark:border-white/[0.06] flex items-center justify-center text-slate-600 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-700 transition-colors"
                  title="Search files"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Share / Copy Deep Link Button */}
            <button
              type="button"
              onClick={() => copyPortfolioDeepLink('finder', activeSection)}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/80 border border-black/[0.04] dark:border-white/[0.06] text-slate-600 dark:text-neutral-300 text-xs font-medium hover:bg-neutral-200/60 dark:hover:bg-neutral-700 transition-colors cursor-pointer shadow-2xs"
              title={language === 'tr' ? 'Bağlantıyı Kopyala (Deep Link)' : 'Copy Deep Link'}
            >
              <Share2 className="w-3.5 h-3.5 text-[#007AFF]" />
              <span className="text-[11px]">{language === 'tr' ? 'Paylaş' : 'Share'}</span>
            </button>

            {windowContext?.isMobile && windowContext.onClose && (
              <button
                type="button"
                onClick={windowContext.onClose}
                className="px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-[11px] font-semibold text-slate-700 dark:text-neutral-200 border border-black/5 dark:border-white/10"
              >
                {language === 'tr' ? 'Bitti' : 'Done'}
              </button>
            )}
          </div>
        </div>

        {/* Content Table / Grid */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-2 custom-scrollbar">
          {/* Music Intro Banner */}
          {activeSection === 'music' && (
            <div className="mb-3.5 p-3.5 rounded-xl bg-neutral-100/80 dark:bg-neutral-800/60 border border-black/5 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-700 dark:text-neutral-300 leading-relaxed max-w-2xl">
                {copy.music.body}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!isAudioPlaying) {
                    playTrack(currentTrack || ORIGINAL_TRACKS[0]);
                  }
                  openWindow('studio');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] hover:bg-blue-600 text-white text-xs font-semibold shrink-0 self-start sm:self-center transition-colors cursor-pointer shadow-xs"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{copy.music.cta}</span>
              </button>
            </div>
          )}

          {/* Trash Section Action Bar */}
          {activeSection === 'trash' && (
            <div className="mb-3.5 p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800/60 border border-black/5 dark:border-white/5 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-neutral-400">
                {language === 'tr'
                  ? `Çöp Sepeti: ${trashItems.length} öğe`
                  : `Trash: ${trashItems.length} ${trashItems.length === 1 ? 'item' : 'items'}`}
              </span>
              <button
                type="button"
                disabled={trashItems.length === 0}
                onClick={() => {
                  emptyTrash();
                  playTrashSound();
                  pushNotification({
                    title: language === 'tr' ? 'Çöp Sepeti Boşaltıldı' : 'Trash Emptied',
                    message:
                      language === 'tr'
                        ? 'Geçici taslak dosyalar kalıcı olarak silindi.'
                        : 'Temporary draft items have been permanently removed.',
                    appId: 'trash',
                  });
                }}
                className="px-3 py-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-700 hover:bg-rose-500 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors text-xs font-medium cursor-pointer shadow-2xs"
              >
                {language === 'tr' ? 'Çöp Sepetini Boşalt' : 'Empty Trash'}
              </button>
            </div>
          )}

          {viewMode === 'list' ? (
            /* EXACT LIST VIEW FROM SCREENSHOT */
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="text-[11px] font-normal text-slate-400 dark:text-neutral-500 border-b border-black/[0.04] dark:border-white/[0.04]">
                  <th className="py-2 pr-4 font-normal">{language === 'tr' ? 'Ad' : 'Name'}</th>
                  <th className="hidden sm:table-cell py-2 px-3 border-l border-neutral-200/70 dark:border-neutral-700/60 font-normal w-48">
                    {language === 'tr' ? 'Değiştirilme Tarihi' : 'Date Modified'}
                  </th>
                  <th className="hidden sm:table-cell py-2 px-3 border-l border-neutral-200/70 dark:border-neutral-700/60 font-normal w-28">
                    {language === 'tr' ? 'Boyut' : 'Size'}
                  </th>
                  <th className="hidden sm:table-cell py-2 pl-3 border-l border-neutral-200/70 dark:border-neutral-700/60 font-normal w-40">
                    {language === 'tr' ? 'Tür' : 'Kind'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedFiles.map((file) => {
                  const isSelected = selectedFileId === file.id;
                  const isThisTrackPlaying =
                    isAudioPlaying && file.track && currentTrack?.id === file.track.id;

                  return (
                    <tr
                      key={file.id}
                      onClick={() => {
                        setSelectedFileId(file.id);
                        if (windowContext?.isMobile) {
                          handleOpenFile(file);
                        }
                      }}
                      onPointerDown={(e) => handleFilePointerDown(e, file)}
                      onContextMenu={(e) => onFileContextMenu(e, file)}
                      onDoubleClick={() => handleOpenFile(file)}
                      className={`cursor-pointer transition-colors group ${
                        isSelected
                          ? 'bg-[#E8F0FE] dark:bg-[#007AFF]/25 text-[#0066CC] dark:text-[#38BDF8] rounded-md'
                          : 'hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 text-slate-800 dark:text-neutral-200'
                      }`}
                    >
                      <td className="py-1.5 pr-4 flex items-center gap-2.5">
                        {file.track ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isThisTrackPlaying) {
                                togglePlay();
                              } else {
                                playTrack(file.track!);
                              }
                            }}
                            title={isThisTrackPlaying ? 'Pause' : 'Play Track'}
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all ${
                              isThisTrackPlaying
                                ? 'bg-[#007AFF] text-white shadow-xs'
                                : 'bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-[#007AFF] hover:text-white'
                            }`}
                          >
                            {isThisTrackPlaying ? (
                              <Pause className="w-3 h-3 fill-current" />
                            ) : (
                              <Play className="w-3 h-3 fill-current ml-0.5" />
                            )}
                          </button>
                        ) : file.kind === 'Folder' ? (
                          <div className="w-5 h-5 flex items-center justify-center shrink-0">
                            <Folder className="w-4 h-4 text-[#007AFF] fill-[#007AFF]/25" />
                          </div>
                        ) : file.kind === 'Application' ? (
                          <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <Volume2 className="w-3 h-3" />
                          </div>
                        ) : (
                          <RedDocIcon />
                        )}
                        <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
                          <div className="min-w-0 flex flex-col">
                            <span className="font-normal text-xs text-slate-900 dark:text-neutral-100 truncate">
                              {file.name}
                            </span>
                            {file.subtitle && (
                              <span className="text-[10px] text-slate-500 dark:text-neutral-400 truncate">
                                {file.subtitle}
                              </span>
                            )}
                          </div>

                          {file.externalUrl && file.externalUrlLabel && (
                            <a
                              href={file.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center self-start sm:self-center px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 hover:bg-[#007AFF] hover:text-white text-[10px] font-medium text-slate-700 dark:text-neutral-200 transition-colors shrink-0 whitespace-nowrap"
                            >
                              {file.externalUrlLabel}
                            </a>
                          )}
                        </div>

                        {isThisTrackPlaying && (
                          <div className="flex items-end gap-0.5 h-2.5 ml-1">
                            <span
                              className="w-0.5 h-2 bg-[#007AFF] rounded-full animate-bounce"
                              style={{ animationDuration: '0.6s' }}
                            />
                            <span
                              className="w-0.5 h-2.5 bg-[#007AFF] rounded-full animate-bounce"
                              style={{ animationDuration: '0.4s', animationDelay: '0.15s' }}
                            />
                            <span
                              className="w-0.5 h-1.5 bg-[#007AFF] rounded-full animate-bounce"
                              style={{ animationDuration: '0.7s', animationDelay: '0.3s' }}
                            />
                          </div>
                        )}
                      </td>
                      <td className="hidden sm:table-cell py-1.5 px-3 text-[11px] text-slate-500 dark:text-neutral-400 font-normal">
                        {file.dateModified}
                      </td>
                      <td className="hidden sm:table-cell py-1.5 px-3 text-[11px] text-slate-500 dark:text-neutral-400 font-normal">
                        {file.size}
                      </td>
                      <td className="hidden sm:table-cell py-1.5 pl-3 text-[11px] text-slate-500 dark:text-neutral-400 font-normal">
                        {file.kind}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : viewMode === 'grid' ? (
            /* GRID VIEW */
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-4 py-4">
              {displayedFiles.map((file) => {
                const isSelected = selectedFileId === file.id;
                const isThisTrackPlaying =
                  isAudioPlaying && file.track && currentTrack?.id === file.track.id;

                return (
                  <div
                    key={file.id}
                    onClick={() => {
                      setSelectedFileId(file.id);
                      if (windowContext?.isMobile) {
                        handleOpenFile(file);
                      }
                    }}
                    onPointerDown={(e) => handleFilePointerDown(e, file)}
                    onContextMenu={(e) => onFileContextMenu(e, file)}
                    onDoubleClick={() => handleOpenFile(file)}
                    className={`flex flex-col items-center text-center p-3 rounded-xl border transition-all cursor-pointer relative group ${
                      isSelected
                        ? 'bg-[#E8F0FE] dark:bg-[#007AFF]/20 border-[#007AFF]/40 ring-1 ring-[#007AFF]/30'
                        : 'border-transparent hover:bg-neutral-100/70 dark:hover:bg-neutral-800/50'
                    }`}
                  >
                    <div className="w-12 h-14 mb-2 flex items-center justify-center relative">
                      {file.track ? (
                        <div
                          className={`w-11 h-11 rounded-full bg-gradient-to-tr ${
                            file.track.coverGradient
                          } flex items-center justify-center text-white shadow-md ${
                            isThisTrackPlaying ? 'ring-2 ring-[#007AFF]' : ''
                          }`}
                        >
                          {isThisTrackPlaying ? (
                            <Pause className="w-4 h-4 fill-white" />
                          ) : (
                            <Music2 className="w-4 h-4" />
                          )}
                        </div>
                      ) : file.kind === 'Folder' ? (
                        <div className="w-12 h-12 flex items-center justify-center">
                          <Folder className="w-10 h-10 text-[#007AFF] fill-[#007AFF]/25 drop-shadow-sm" />
                        </div>
                      ) : file.kind === 'Application' ? (
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow-lg border border-white/20">
                          <Volume2 className="w-6 h-6" />
                        </div>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="w-10 h-10 text-[#EF4444]"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="8" y1="13" x2="16" y2="13" />
                          <line x1="8" y1="17" x2="14" y2="17" />
                        </svg>
                      )}
                    </div>
                    <span className="text-xs text-slate-800 dark:text-white font-medium line-clamp-2 break-all">
                      {file.name}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5">{file.size}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            /* COLUMNS VIEW */
            <div className="flex h-full border border-black/[0.06] dark:border-white/[0.06] rounded-xl overflow-hidden bg-white dark:bg-neutral-900">
              <div className="w-64 border-r border-black/[0.06] dark:border-white/[0.06] overflow-y-auto p-2">
                {displayedFiles.map((file) => {
                  const isSelected = selectedFileId === file.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => {
                        setSelectedFileId(file.id);
                        if (windowContext?.isMobile) {
                          handleOpenFile(file);
                        }
                      }}
                      onDoubleClick={() => handleOpenFile(file)}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-xs text-left transition-colors ${
                        isSelected
                          ? 'bg-[#007AFF] text-white'
                          : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-slate-800 dark:text-neutral-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {file.track ? (
                          <Music2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        ) : file.kind === 'Folder' ? (
                          <Folder className="w-3.5 h-3.5 text-[#007AFF] fill-[#007AFF]/25 shrink-0" />
                        ) : file.kind === 'Application' ? (
                          <Volume2 className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                        ) : (
                          <RedDocIcon />
                        )}
                        <span className="truncate">{file.name}</span>
                      </div>
                      <span className="text-[10px] opacity-75">{file.size}</span>
                    </button>
                  );
                })}
              </div>

              {/* Column Inspector Preview */}
              <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
                {selectedFileId ? (
                  (() => {
                    const activeFile = displayedFiles.find((f) => f.id === selectedFileId);
                    if (!activeFile) return null;
                    return (
                      <div className="max-w-xs flex flex-col items-center gap-3">
                        <div className="w-16 h-20 flex items-center justify-center">
                          {activeFile.track ? (
                            <div
                              className={`w-14 h-14 rounded-full bg-gradient-to-tr ${activeFile.track.coverGradient} flex items-center justify-center text-white shadow-md`}
                            >
                              <Music2 className="w-6 h-6" />
                            </div>
                          ) : activeFile.kind === 'Folder' ? (
                            <Folder className="w-14 h-14 text-[#007AFF] fill-[#007AFF]/25" />
                          ) : activeFile.kind === 'Application' ? (
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow-lg border border-white/20">
                              <Volume2 className="w-7 h-7" />
                            </div>
                          ) : (
                            <RedDocIcon />
                          )}
                        </div>
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                          {activeFile.name}
                        </h2>
                        {activeFile.subtitle && (
                          <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                            {activeFile.subtitle}
                          </p>
                        )}
                        <div className="text-xs text-slate-400 space-y-1">
                          <p>Kind: {activeFile.kind}</p>
                          <p>Size: {activeFile.size}</p>
                          <p>Modified: {activeFile.dateModified}</p>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                          {activeFile.kind === 'Folder' ? (
                            <button
                              type="button"
                              onClick={() => setActiveSection(activeFile.targetSection || 'music')}
                              className="px-4 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-medium hover:bg-blue-600 transition-colors cursor-pointer"
                            >
                              Open Folder
                            </button>
                          ) : activeFile.targetAppId ? (
                            <button
                              type="button"
                              onClick={() => openWindow(activeFile.targetAppId!)}
                              className="px-4 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-medium hover:bg-blue-600 transition-colors cursor-pointer flex items-center gap-1.5"
                            >
                              <span>Open App</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setQuickLookFileId(activeFile.id)}
                              className="px-4 py-1.5 rounded-lg bg-[#007AFF] text-white text-xs font-medium hover:bg-blue-600 transition-colors cursor-pointer"
                            >
                              {language === 'tr' ? 'Hızlı Bakış' : 'Quick Look'}
                            </button>
                          )}
                          {activeFile.track && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isAudioPlaying && currentTrack?.id === activeFile.track!.id) {
                                  togglePlay();
                                } else {
                                  playTrack(activeFile.track!);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-800 dark:text-white text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5"
                            >
                              {isAudioPlaying && currentTrack?.id === activeFile.track.id ? (
                                <>
                                  <Pause className="w-3 h-3 fill-current" />
                                  <span>{language === 'tr' ? 'Durdur' : 'Pause'}</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3 h-3 fill-current ml-0.5" />
                                  <span>{language === 'tr' ? 'Dinle' : 'Listen'}</span>
                                </>
                              )}
                            </button>
                          )}
                          {activeFile.externalUrl && activeFile.externalUrlLabel && (
                            <a
                              href={activeFile.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-800 dark:text-white text-xs font-medium transition-colors inline-flex items-center"
                            >
                              {activeFile.externalUrlLabel}
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-xs text-slate-400">Select an item to view preview</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="h-7 px-6 border-t border-black/[0.04] dark:border-white/[0.04] flex items-center justify-between text-[11px] text-slate-400 dark:text-neutral-500 bg-neutral-50/50 dark:bg-neutral-900/50 shrink-0">
          <span>{displayedFiles.length} items</span>
          <span>1.4 TB available</span>
        </div>
      </div>

      {/* Unified macOS Quick Look Preview Modal */}
      <FinderQuickLookModal
        file={quickLookFile}
        isOpen={Boolean(quickLookFile)}
        onClose={() => setQuickLookFileId(null)}
      />
    </div>
  );
};
